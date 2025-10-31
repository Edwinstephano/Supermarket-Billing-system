from rest_framework import viewsets
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db.models import Q, Sum, Count
from django.utils import timezone
from .models import User, Customer, Product, Bill, BillItem
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer, UserSerializer,
    CustomerSerializer, ProductSerializer, BillSerializer, 
    BillCreateSerializer, BillUpdateSerializer
)


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'



class IsUserOrAdmin(permissions.BasePermission):
    pass

# UserViewSet for admin to list all users (role 'user')
class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.filter(role='user')
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login(request):
    serializer = UserLoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def profile(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


# Customer Views
class CustomerListCreateView(generics.ListCreateAPIView):
    serializer_class = CustomerSerializer
    permission_classes = [IsAdminUser]
    
    def get_queryset(self):
        search = self.request.query_params.get('search', None)
        queryset = Customer.objects.all()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | 
                Q(email__icontains=search) |
                Q(phone__icontains=search)
            )
        return queryset


class CustomerDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    permission_classes = [IsAdminUser]


# Product Views
class ProductListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductSerializer
    permission_classes = [IsUserOrAdmin]
    
    def get_queryset(self):
        search = self.request.query_params.get('search', None)
        category = self.request.query_params.get('category', None)
        in_stock = self.request.query_params.get('in_stock', None)
        
        queryset = Product.objects.all()
        
        if search:
            queryset = queryset.filter(name__icontains=search)
        if category:
            queryset = queryset.filter(category=category)
        if in_stock == 'true':
            queryset = queryset.filter(stock_quantity__gt=0)
        
        return queryset
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
    
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.IsAuthenticated()]
        return [IsAdminUser()]
    
    def create(self, request, *args, **kwargs):
        try:
            return super().create(request, *args, **kwargs)
        except Exception as e:
            from rest_framework.response import Response
            from rest_framework import status
            return Response(
                {'error': f'Error creating product: {str(e)}'}, 
                status=status.HTTP_400_BAD_REQUEST
            )


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsUserOrAdmin]
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
    
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.IsAuthenticated()]
        return [IsAdminUser()]


# Public Products (read-only for landing page)
class PublicProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        search = self.request.query_params.get('search', None)
        category = self.request.query_params.get('category', None)
        in_stock = self.request.query_params.get('in_stock', None)

        queryset = Product.objects.all()

        if search:
            queryset = queryset.filter(name__icontains=search)
        if category:
            queryset = queryset.filter(category=category)
        if in_stock == 'true':
            queryset = queryset.filter(stock_quantity__gt=0)

        return queryset

# Bill Views
class BillListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsUserOrAdmin]
    pagination_class = None 
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return BillCreateSerializer
        return BillSerializer
    
    def get_queryset(self):
        user = self.request.user
        queryset = Bill.objects.select_related('customer', 'created_by').prefetch_related('bill_items__product')
        # Users can only see their own bills, admins can see all
        if user.role == 'user':
            queryset = queryset.filter(user=user)
        return queryset
    
    def get_permissions(self):
        return [IsUserOrAdmin()]


class BillDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Bill.objects.select_related('customer', 'created_by').prefetch_related('bill_items__product')
    permission_classes = [IsUserOrAdmin]
    
    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return BillUpdateSerializer
        return BillSerializer
    
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.IsAuthenticated()]
        return [IsAdminUser()]


# Dashboard/Statistics Views
@api_view(['GET'])
@permission_classes([IsAdminUser])
def dashboard_stats(request):
    today = timezone.now().date()
    this_month = today.replace(day=1)
    
    # Basic stats
    total_customers = User.objects.filter(role='user').count()
    total_products = Product.objects.count()
    total_bills = Bill.objects.count()
    total_revenue = Bill.objects.aggregate(total=Sum('total_amount'))['total'] or 0
    
    # Today's stats
    today_bills = Bill.objects.filter(created_at__date=today).count()
    today_revenue = Bill.objects.filter(created_at__date=today).aggregate(total=Sum('total_amount'))['total'] or 0
    
    # This month's stats
    month_bills = Bill.objects.filter(created_at__date__gte=this_month).count()
    month_revenue = Bill.objects.filter(created_at__date__gte=this_month).aggregate(total=Sum('total_amount'))['total'] or 0
    
    # Low stock products
    low_stock_qs = Product.objects.filter(stock_quantity__lt=10)
    low_stock_products = low_stock_qs.count()
    low_stock_product_names = list(low_stock_qs.values_list('name', flat=True))
    
   
    
    return Response({
        'total_customers': total_customers,
        'total_products': total_products,
        'total_bills': total_bills,
        'total_revenue': float(total_revenue),
        'today_bills': today_bills,
        'today_revenue': float(today_revenue),
        'month_bills': month_bills,
        'month_revenue': float(month_revenue),
        'low_stock_products': low_stock_products,
        'low_stock_product_names': low_stock_product_names,
        
    })


@api_view(['GET'])
@permission_classes([IsAdminUser])
def recent_activity(request):
    recent_bills = Bill.objects.select_related('customer').order_by('-created_at')[:10]
    recent_customers = Customer.objects.order_by('-created_at')[:5]
    
    return Response({
        'recent_bills': BillSerializer(recent_bills, many=True).data,
        'recent_customers': CustomerSerializer(recent_customers, many=True).data
    })


# Product Categories
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def product_categories(request):
    categories = Product.CATEGORY_CHOICES
    return Response([{'value': choice[0], 'label': choice[1]} for choice in categories])