from django.urls import path, include
from . import views
from rest_framework.routers import DefaultRouter

# Register UserViewSet for /users/ endpoint
router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='user')

urlpatterns = [
    # Authentication
    path('auth/register/', views.register, name='register'),
    path('auth/login/', views.login, name='login'),
    path('auth/profile/', views.profile, name='profile'),
    
    # Customers
    path('customers/', views.CustomerListCreateView.as_view(), name='customer-list-create'),
    path('customers/<int:pk>/', views.CustomerDetailView.as_view(), name='customer-detail'),
    
    # Products
    path('products/', views.ProductListCreateView.as_view(), name='product-list-create'),
    path('products/<int:pk>/', views.ProductDetailView.as_view(), name='product-detail'),
    path('products/categories/', views.product_categories, name='product-categories'),
    # Public read-only products
    path('public/products/', views.PublicProductListView.as_view(), name='public-product-list'),
    
    # Bills
    path('bills/', views.BillListCreateView.as_view(), name='bill-list-create'),
    path('bills/<int:pk>/', views.BillDetailView.as_view(), name='bill-detail'),
    
    # Dashboard
    path('dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
    path('dashboard/recent-activity/', views.recent_activity, name='recent-activity'),
    # Users endpoint (router)
    path('', include(router.urls)),
]
