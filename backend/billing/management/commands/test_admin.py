from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from billing.models import Customer, Product, Bill, BillItem

User = get_user_model()

class Command(BaseCommand):
    help = 'Test admin functionality by creating sample data'

    def handle(self, *args, **options):
        # Create a test customer
        customer, created = Customer.objects.get_or_create(
            email='test@example.com',
            defaults={
                'name': 'Test Customer',
                'phone': '123-456-7890',
                'address': '123 Test Street'
            }
        )
        
        if created:
            self.stdout.write(self.style.SUCCESS('Created test customer'))
        else:
            self.stdout.write(self.style.WARNING('Test customer already exists'))
        
        # Create a test product
        product, created = Product.objects.get_or_create(
            name='Test Product',
            defaults={
                'category': 'other',
                'price': 10.00,
                'stock_quantity': 100,
                'description': 'A test product for admin testing'
            }
        )
        
        if created:
            self.stdout.write(self.style.SUCCESS('Created test product'))
        else:
            self.stdout.write(self.style.WARNING('Test product already exists'))
        
        # Create a test bill
        bill, created = Bill.objects.get_or_create(
            customer=customer,
            defaults={
                'total_amount': 0.00
            }
        )
        
        if created:
            self.stdout.write(self.style.SUCCESS('Created test bill'))
        else:
            self.stdout.write(self.style.WARNING('Test bill already exists'))
        
        # Create a test bill item
        bill_item, created = BillItem.objects.get_or_create(
            bill=bill,
            product=product,
            defaults={
                'quantity': 2,
                'price': product.price
            }
        )
        
        if created:
            self.stdout.write(self.style.SUCCESS('Created test bill item'))
        else:
            self.stdout.write(self.style.WARNING('Test bill item already exists'))
        
        # Update bill total
        bill.calculate_total()
        
        self.stdout.write(
            self.style.SUCCESS(
                f'Admin test data created successfully!\n'
                f'Customer: {customer.name}\n'
                f'Product: {product.name}\n'
                f'Bill: #{bill.id} - Total: ${bill.total_amount}\n'
                f'Bill Item: {bill_item.product.name} x {bill_item.quantity} = ${bill_item.subtotal}'
            )
        )

