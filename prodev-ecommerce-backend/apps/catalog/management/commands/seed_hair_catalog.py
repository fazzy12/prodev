from decimal import Decimal
from django.core.management.base import BaseCommand
from apps.catalog.models import Category, Product


class Command(BaseCommand):
    help = 'Seeds the database with realistic hair extension categories and products'

    def handle(self, *args, **options):
        categories_data = [
            {
                'name': 'Lace Front Wigs',
                'description': 'Pre-plucked 13x4 and 13x6 HD transparent lace wigs in 100% virgin human hair.',
            },
            {
                'name': 'Raw Hair Bundles',
                'description': 'Single-donor, unprocessed raw Vietnamese, Burmese, and Cambodian hair bundles.',
            },
            {
                'name': 'HD Closures & Frontals',
                'description': 'Ultra-thin 5x5, 6x6, and 13x4 melt-ready Swiss & HD lace closures and frontals.',
            },
            {
                'name': 'Clip-In Extensions',
                'description': 'Seamless, double-drawn PU and lace weft clip-in sets for instant volume and length.',
            },
            {
                'name': 'Hair Care & Styling',
                'description': 'Sulfate-free hydrating shampoos, lace melt sprays, edge controls, and thermal serums.',
            },
        ]

        category_map = {}
        for cat_info in categories_data:
            category, created = Category.objects.get_or_create(
                name=cat_info['name'],
                defaults={'description': cat_info['description']},
            )
            category_map[cat_info['name']] = category
            status = 'Created' if created else 'Exists'
            self.stdout.write(f'[{status}] Category: {category.name}')

        products_data = [
            # 1. Lace Front Wigs (4 products)
            {
                'category': 'Lace Front Wigs',
                'name': '24-Inch Body Wave 13x4 HD Lace Front Wig (180% Density)',
                'description': 'Luxurious 24-inch Brazilian Body Wave 13x4 HD lace wig with pre-plucked hairline, bleached knots, and adjustable elastic band. Holds curls effortlessly.',
                'price': Decimal('285.00'),
                'stock_quantity': 14,
                'image_url': 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'Lace Front Wigs',
                'name': '28-Inch Bone Straight 13x6 Transparent Lace Wig (200% Density)',
                'description': 'Silky, bone-straight 28-inch raw Vietnamese 13x6 deep-part lace front wig. Zero tangling, natural luster, and flat-iron ready.',
                'price': Decimal('360.00'),
                'stock_quantity': 7,
                'image_url': 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'Lace Front Wigs',
                'name': '14-Inch Blunt Cut Bob 13x4 Lace Wig (150% Density)',
                'description': 'Chic, razor-sharp 14-inch jet-black blunt bob with undetectable HD lace parting and glueless ear-to-ear fit.',
                'price': Decimal('175.00'),
                'stock_quantity': 22,
                'image_url': 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'Lace Front Wigs',
                'name': '26-Inch Water Wave Glueless 5x5 Closure Wig (200% Density)',
                'description': 'Defined 26-inch wet-and-wavy water wave curls with beginner-friendly 5x5 pre-cut HD lace closure. No glue required.',
                'price': Decimal('310.00'),
                'stock_quantity': 0,  # Out-of-stock item for testing in_stock filter
                'image_url': 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80',
            },

            # 2. Raw Hair Bundles (4 products)
            {
                'category': 'Raw Hair Bundles',
                'name': '22-Inch Raw Burmese Curly Bundles (3-Bundle Deal)',
                'description': 'Three full 100g bundles of 22-inch authentic raw Burmese tight curls. Double-machine wefted to prevent shedding and frizz.',
                'price': Decimal('240.00'),
                'stock_quantity': 18,
                'image_url': 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'Raw Hair Bundles',
                'name': '18-Inch Raw Cambodian Natural Straight Single Bundle',
                'description': 'One 100g bundle of 18-inch coarse-textured raw Cambodian straight hair that blends seamlessly with pressed natural hair.',
                'price': Decimal('95.00'),
                'stock_quantity': 30,
                'image_url': 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'Raw Hair Bundles',
                'name': '26-Inch Virgin Peruvian Deep Wave Bundles (3-Pack)',
                'description': 'Bouncy, voluminous 26-inch Peruvian Deep Wave bundles with thick ends from root to tip. Can be lifted to #613 honey blonde.',
                'price': Decimal('265.00'),
                'stock_quantity': 9,
                'image_url': 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'Raw Hair Bundles',
                'name': '30-Inch Luxury Raw Vietnamese Straight Bundles (4-Pack)',
                'description': 'Statement 30-inch extra-long raw Vietnamese straight bundles (400g total). Glass-hair shine and cuticle-aligned durability.',
                'price': Decimal('420.00'),
                'stock_quantity': 4,
                'image_url': 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=800&q=80',
            },

            # 3. HD Closures & Frontals (2 products)
            {
                'category': 'HD Closures & Frontals',
                'name': '20-Inch 5x5 HD Lace Closure - Body Wave',
                'description': 'Film-grade 0.10mm 5x5 HD lace closure in 20-inch Body Wave. Melts invisibly into all skin tones with zero gray cast.',
                'price': Decimal('115.00'),
                'stock_quantity': 19,
                'image_url': 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'HD Closures & Frontals',
                'name': '22-Inch 13x4 Ear-to-Ear HD Lace Frontal - Straight',
                'description': 'Full-perimeter 13x4 HD lace frontal in 22-inch silky straight texture for versatile half-up half-down and ponytail styles.',
                'price': Decimal('145.00'),
                'stock_quantity': 0,  # Out-of-stock item
                'image_url': 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=80',
            },

            # 4. Clip-In Extensions (2 products)
            {
                'category': 'Clip-In Extensions',
                'name': '20-Inch Seamless Kinky Straight Clip-In Set (160g, 9 Pieces)',
                'description': 'Ultra-flat silicone-weft 20-inch Kinky Straight clip-ins engineered to match blow-dried 3C–4C natural textures.',
                'price': Decimal('155.00'),
                'stock_quantity': 12,
                'image_url': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'Clip-In Extensions',
                'name': '18-Inch Honey Blonde (#27) Body Wave Clip-Ins (140g)',
                'description': 'Sun-kissed #27 honey blonde 18-inch Body Wave 7-piece clip-in set with silicone-lined non-slip stainless clips.',
                'price': Decimal('135.00'),
                'stock_quantity': 11,
                'image_url': 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
            },

            # 5. Hair Care & Styling (3 products)
            {
                'category': 'Hair Care & Styling',
                'name': 'Extreme Hold Invisible Lace Melt Spray (120ml)',
                'description': 'Humidity-resistant, residue-free lace melting spray for seamless daily wig installs without harsh solvents.',
                'price': Decimal('22.00'),
                'stock_quantity': 45,
                'image_url': 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'Hair Care & Styling',
                'name': 'Argan & Silk Keratin Extension Revival Serum (100ml)',
                'description': 'Lightweight, non-greasy heat protectant and shine serum formulated specifically for raw and virgin hair extensions.',
                'price': Decimal('28.50'),
                'stock_quantity': 38,
                'image_url': 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=80',
            },
            {
                'category': 'Hair Care & Styling',
                'name': 'Sulfate-Free Moisture Restore Shampoo & Mask Duo',
                'description': 'pH-balanced cleansing and deep-conditioning bundle to keep curly and wavy extensions soft, defined, and tangle-free.',
                'price': Decimal('46.00'),
                'stock_quantity': 25,
                'image_url': 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=800&q=80',
            },
        ]
        
        product_fields = {f.name for f in Product._meta.get_fields()}
        created_count = 0

        for item in products_data:
            category = category_map[item['category']]
            defaults = {
                'category': category,
                'description': item['description'],
                'price': item['price'],
                'stock_quantity': item['stock_quantity'],
            }
            if 'image_url' in product_fields:
                defaults['image_url'] = item['image_url']
            elif 'image' in product_fields:
                defaults['image'] = item['image_url']

            product, created = Product.objects.get_or_create(
                name=item['name'],
                defaults=defaults,
            )
            if created:
                created_count += 1
                self.stdout.write(
                    f'[Created] Product: {product.name} (${product.price})')
            else:
                self.stdout.write(f'[Exists]  Product: {product.name}')

        self.stdout.write(
            self.style.SUCCESS(
                f'\nDone! {len(categories_data)} categories verified and {created_count} new hair extension products seeded.'
            )
        )
