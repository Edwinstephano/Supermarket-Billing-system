from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User, Customer, Product, Bill, BillItem


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    address = serializers.CharField(required=False, allow_blank=True)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'first_name', 'last_name', 'phone', 'address', 'password', 'password_confirm')
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        validated_data['role'] = 'user'
        user = User.objects.create_user(**validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')
        
        if username and password:
            user = authenticate(username=username, password=password)
            if not user:
                raise serializers.ValidationError('Invalid credentials')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled')
            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError('Must include username and password')



class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ('id', 'username', 'name', 'email', 'first_name', 'last_name', 'phone', 'address', 'role', 'created_at')
        read_only_fields = ('id', 'created_at')

    def get_name(self, obj):
        full_name = f"{obj.first_name} {obj.last_name}".strip()
        return full_name if full_name else obj.username


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = '__all__'
        read_only_fields = ('created_at',)


class ProductSerializer(serializers.ModelSerializer):
    is_in_stock = serializers.ReadOnlyField()
    image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Product
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')
    
    def validate_price(self, value):
        """Validate price field"""
        if value is not None:
            try:
                
                from decimal import Decimal
                if isinstance(value, str):
                    value = Decimal(value)
                return value
            except (ValueError, TypeError):
                raise serializers.ValidationError("Invalid price format")
        return value
    
    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None
    
    def validate(self, attrs):
        """Override validation to handle image field properly"""
        
        return attrs


class BillItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_category = serializers.CharField(source='product.category', read_only=True)
    
    class Meta:
        model = BillItem
        fields = ('id', 'product', 'product_name', 'product_category', 'quantity', 'price', 'subtotal')
        read_only_fields = ('price', 'subtotal')
    
    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than 0")
        return value
    
    def validate_product(self, value):
        if not value.is_in_stock:
            raise serializers.ValidationError("Product is out of stock")
        return value


class BillSerializer(serializers.ModelSerializer):
    customer_name_display = serializers.SerializerMethodField()
    customer_email_display = serializers.SerializerMethodField()
    bill_items = BillItemSerializer(many=True, read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    
    class Meta:
        model = Bill
        fields = ('id', 'customer', 'user', 'customer_name', 'customer_email', 'customer_phone', 'customer_address',
                 'customer_name_display', 'customer_email_display', 'total_amount', 
                 'created_at', 'created_by_username', 'bill_items')
        read_only_fields = ('total_amount', 'created_at', 'created_by_username')
    
    def get_customer_name_display(self, obj):
        return obj.customer.name if obj.customer else obj.customer_name
    
    def get_customer_email_display(self, obj):
        return obj.customer.email if obj.customer else obj.customer_email
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class BillCreateSerializer(serializers.ModelSerializer):
    bill_items = BillItemSerializer(many=True)
    customer_name = serializers.CharField(required=False)
    customer_email = serializers.EmailField(required=False)
    customer_phone = serializers.CharField(required=False)
    customer_address = serializers.CharField(required=False)
    
    class Meta:
        model = Bill
        fields = ('customer', 'user', 'customer_name', 'customer_email', 'customer_phone', 'customer_address', 'bill_items')
    
    def create(self, validated_data):
        bill_items_data = validated_data.pop('bill_items')
        user = self.context['request'].user
        
        # Create bill with user data
        bill = Bill.objects.create(
            user=user,
            customer_name=validated_data.get('customer_name', ''),
            customer_email=validated_data.get('customer_email', ''),
            customer_phone=validated_data.get('customer_phone', ''),
            customer_address=validated_data.get('customer_address', ''),
            created_by=user
        )
        
        for item_data in bill_items_data:
            product = item_data['product']
            quantity = item_data['quantity']
            
            if product.stock_quantity < quantity:
                raise serializers.ValidationError(
                    f"Insufficient stock for {product.name}. Available: {product.stock_quantity}"
                )
            
            # Create bill item with current product price
            BillItem.objects.create(
                bill=bill,
                product=product,
                quantity=quantity,
                price=product.price
            )
            
            # Update product stock
            product.stock_quantity -= quantity
            product.save()
        
        return bill


class BillUpdateSerializer(serializers.ModelSerializer):
    bill_items = BillItemSerializer(many=True, required=False)
    
    class Meta:
        model = Bill
        fields = ('customer', 'bill_items')
    
    def update(self, instance, validated_data):
        bill_items_data = validated_data.pop('bill_items', None)
        
        # Update customer if provided
        if 'customer' in validated_data:
            instance.customer = validated_data['customer']
            instance.save()
        
        # Update bill items if provided
        if bill_items_data is not None:
            instance.bill_items.all().delete()
            
            # Add new items
            for item_data in bill_items_data:
                product = item_data['product']
                quantity = item_data['quantity']
                
             
                if product.stock_quantity < quantity:
                    raise serializers.ValidationError(
                        f"Insufficient stock for {product.name}. Available: {product.stock_quantity}"
                    )
                
                BillItem.objects.create(
                    bill=instance,
                    product=product,
                    quantity=quantity,
                    price=product.price
                )
                
               
                product.stock_quantity -= quantity
                product.save()
        
        return instance