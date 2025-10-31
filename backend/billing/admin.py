from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from .models import User, Customer, Product, Bill, BillItem


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'role', 'is_active', 'created_at')
    list_filter = ('role', 'is_active', 'created_at')
    search_fields = ('username', 'email')
    ordering = ('-created_at',)
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('role', 'created_at')}),
    )
    readonly_fields = ('created_at',)
    
    def get_readonly_fields(self, request, obj=None):
        readonly_fields = list(super().get_readonly_fields(request, obj))
        # Make role read-only for existing users to prevent role changes
        if obj:  
            readonly_fields.append('role')
        return readonly_fields


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'phone', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'email', 'phone')
    ordering = ('-created_at',)
    list_editable = ('phone',)
    actions = ['export_customer_data']
    
    def has_add_permission(self, request):
        return True
    
    def has_change_permission(self, request, obj=None):
        return True
    
    def has_delete_permission(self, request, obj=None):
        return True
    
    def export_customer_data(self, request, queryset):
        """Admin action to export customer data"""
        # This is a placeholder - you can implement actual export functionality
        self.message_user(request, f'Export functionality for {queryset.count()} customers would be implemented here.')
    export_customer_data.short_description = "Export selected customers"


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'stock_quantity', 'stock_status', 'image_preview', 'created_at')
    list_filter = ('category', 'created_at')
    search_fields = ('name', 'description')
    ordering = ('name',)
    readonly_fields = ('created_at', 'updated_at', 'image_preview')
    list_editable = ('price', 'stock_quantity')
    actions = ['update_stock_status']
    
    def has_add_permission(self, request):
        return True
    
    def has_change_permission(self, request, obj=None):
        return True
    
    def has_delete_permission(self, request, obj=None):
        return True
    
    def stock_status(self, obj):
        if obj.stock_quantity > 10:
            return format_html('<span style="color: green;">In Stock</span>')
        elif obj.stock_quantity > 0:
            return format_html('<span style="color: orange;">Low Stock</span>')
        else:
            return format_html('<span style="color: red;">Out of Stock</span>')
    stock_status.short_description = 'Stock Status'
    
    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" width="50" height="50" style="border-radius: 5px;" />', obj.image.url)
        return "No Image"
    image_preview.short_description = 'Image Preview'
    
    def update_stock_status(self, request, queryset):
        """Admin action to update stock status for selected products"""
        updated = 0
        for product in queryset:
            if product.stock_quantity <= 0:
                product.stock_quantity = 10  
                product.save()
                updated += 1
        self.message_user(request, f'Updated stock for {updated} products.')
    update_stock_status.short_description = "Restock selected products"


class BillItemInline(admin.TabularInline):
    model = BillItem
    extra = 0
    readonly_fields = ('subtotal',)


@admin.register(Bill)
class BillAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer', 'total_amount', 'created_at', 'created_by')
    list_filter = ('created_at', 'created_by')
    search_fields = ('customer__name', 'customer__email')
    ordering = ('-created_at',)
    readonly_fields = ('total_amount', 'created_at')
    inlines = [BillItemInline]
    actions = ['recalculate_totals']
    
    def has_add_permission(self, request):
        return True
    
    def has_change_permission(self, request, obj=None):
        return True
    
    def has_delete_permission(self, request, obj=None):
        return True
    
    def save_model(self, request, obj, form, change):
        if not change:  # Only set created_by for new objects
            obj.created_by = request.user
        super().save_model(request, obj, form, change)
        # Recalculate total after saving
        obj.calculate_total()
    
    def recalculate_totals(self, request, queryset):
        """Admin action to recalculate totals for selected bills"""
        updated = 0
        for bill in queryset:
            bill.calculate_total()
            updated += 1
        self.message_user(request, f'Recalculated totals for {updated} bills.')
    recalculate_totals.short_description = "Recalculate totals for selected bills"


@admin.register(BillItem)
class BillItemAdmin(admin.ModelAdmin):
    list_display = ('bill', 'product', 'quantity', 'price', 'subtotal')
    list_filter = ('bill__created_at', 'product__category')
    search_fields = ('bill__customer__name', 'product__name')
    readonly_fields = ('subtotal',)