from decimal import Decimal
from django.core.management.base import BaseCommand
from apps.catalog.models import Category, HeroSlide, Product, PromoBanner


class Command(BaseCommand):
    help = "Seeds Nature's Wig Shop real hair catalog with dynamic option groups."

    def handle(self, *args, **options):
        categories_data = [
            {
                'name': 'Raw Hair Bundles',
                'description': '300g single-donor ultra-full raw hair bundles.',
            },
            {
                'name': 'Lace Front Wigs',
                'description': 'Custom-constructed & ready-to-wear HD lace wigs (1kg packaged).',
            },
            {
                'name': 'HD Closures & Frontals',
                'description': '2x6 through 12x6 closures, frontals, 360 and full lace options.',
            },
            {
                'name': 'Ponytails & Kids',
                'description': '150g 4c draw-string ponytails and custom child kinky units.',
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

        standard_closures = [
            {'label': 'Bundles Only (No Closure)', 'price': 0},
            {'label': '2x6 Closure', 'price': 80000},
            {'label': '6x6 Closure', 'price': 95000},
            {'label': '7x6 Closure', 'price': 105000},
            {'label': '8x6 Closure', 'price': 115000},
            {'label': '9x6 Closure', 'price': 135000},
            {'label': '12x6 Closure', 'price': 150000},
            {'label': 'Frontal', 'price': 150000},
            {'label': '360 Unit', 'price': 450000},
            {'label': 'Full Lace', 'price': 500000},
        ]

        standard_wigging = [
            {'label': 'Raw Hair Only (No Wigging)', 'price': 0},
            {'label': 'Normal Wigging with Closure', 'price': 25000},
            {'label': 'Wigging with Frontal', 'price': 30000},
            {'label': 'V-Part Wigging', 'price': 55000},
            {'label': 'Half Wigging', 'price': 55000},
            {'label': 'Layering', 'price': 25000},
            {'label': 'Coloring (16")', 'price': 70000},
            {'label': 'Coloring (26")', 'price': 180000},
        ]

        ada_wigging = [
            {'label': 'Raw Hair Only (No Wigging)', 'price': 0},
            {'label': 'Normal Wigging with Closure', 'price': 25000},
            {'label': 'Wigging with Frontal', 'price': 30000},
            {'label': 'V-Part Wigging', 'price': 55000},
            {'label': 'Half Wigging (Ada)', 'price': 70000},
            {'label': 'Layering', 'price': 25000},
            {'label': 'Coloring (16")', 'price': 70000},
            {'label': 'Coloring (26")', 'price': 180000},
        ]

        aku_lengths = [
            {'label': '10"', 'price': 362000},
            {'label': '12"', 'price': 392000},
            {'label': '14"', 'price': 421000},
            {'label': '16"', 'price': 441000},
            {'label': '18"', 'price': 480000},
            {'label': '20"', 'price': 556000},
            {'label': '22"', 'price': 630000},
            {'label': '24"', 'price': 690000},
            {'label': '26"', 'price': 749000},
        ]

        ifechukwu_lengths = [
            {'label': item['label'], 'price': item['price'] + 25000}
            for item in aku_lengths
        ]

        products_data = [
            {
                'category': 'Raw Hair Bundles',
                'name': 'EZIUZO COARSE 250% Density Ultra Full (300g) SDD',
                'description': 'Signature EziUzo Coarse 250% density ultra-full 300g Super Double Drawn (SDD) raw hair. Thick from weft to tip and blends seamlessly with Afro-textured hair.',
                'price': Decimal('382000.00'),
                'stock_quantity': 15,
                'weight_grams': 300,
                'image_url': 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85',
                'customization_options': {
                    'option_groups': [
                        {
                            'name': 'Length',
                            'replaces_base_price': True,
                            'choices': [
                                {'label': '10"', 'price': 382000},
                                {'label': '12"', 'price': 412000},
                                {'label': '14"', 'price': 431000},
                                {'label': '16"', 'price': 465000},
                                {'label': '18"', 'price': 516000},
                                {'label': '20"', 'price': 680000},
                                {'label': '22"', 'price': 695000},
                                {'label': '24"', 'price': 883000},
                                {'label': '26"', 'price': 890000},
                            ],
                        },
                        {
                            'name': 'Closure / Lace Size',
                            'replaces_base_price': False,
                            'choices': standard_closures,
                        },
                        {
                            'name': 'Wigging & Styling',
                            'replaces_base_price': False,
                            'choices': standard_wigging,
                        },
                    ],
                },
            },
            {
                'category': 'Raw Hair Bundles',
                'name': 'Wig Ada (Virgin) / Soft 4b/4c 250% Density Ultra Thick (300g)',
                'description': 'Bestselling Wig Ada Virgin Soft 4b/4c texture in 250% ultra-thick 300g density. Trending video spec: 24" with 7x6 closure.',
                'price': Decimal('403000.00'),
                'stock_quantity': 12,
                'weight_grams': 300,
                'image_url': 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=900&q=85',
                'customization_options': {
                    'processing_note': 'Trending Video Spec: 24" with 7x6 Closure',
                    'option_groups': [
                        {
                            'name': 'Length',
                            'replaces_base_price': True,
                            'choices': [
                                {'label': '8"', 'price': 403000},
                                {'label': '10"', 'price': 433000},
                                {'label': '12"', 'price': 477000},
                                {'label': '14"', 'price': 512000},
                                {'label': '16"', 'price': 556000},
                                {'label': '18"', 'price': 665000},
                                {'label': '20"', 'price': 750000},
                                {'label': '22"', 'price': 790000},
                                {'label': '24"', 'price': 943000},
                            ],
                        },
                        {
                            'name': 'Closure / Lace Size',
                            'replaces_base_price': False,
                            'choices': standard_closures,
                        },
                        {
                            'name': 'Wigging & Styling',
                            'replaces_base_price': False,
                            'choices': ada_wigging,
                        },
                    ],
                },
            },
            {
                'category': 'Raw Hair Bundles',
                'name': 'Wig Ada / 4c / New Soft 4b 200% Density (Double Drawn) (300g)',
                'description': 'Full-bodied 200% density double-drawn 300g bundles in Wig Ada, 4c, or New Soft 4b textures up to 30 inches.',
                'price': Decimal('398000.00'),
                'stock_quantity': 14,
                'weight_grams': 300,
                'image_url': 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=900&q=85',
                'customization_options': {
                    'option_groups': [
                        {
                            'name': 'Length',
                            'replaces_base_price': True,
                            'choices': [
                                {'label': '12"', 'price': 398000},
                                {'label': '14"', 'price': 431000},
                                {'label': '16"', 'price': 451000},
                                {'label': '18"', 'price': 531000},
                                {'label': '20"', 'price': 681000},
                                {'label': '22"', 'price': 715000},
                                {'label': '24"', 'price': 745000},
                                {'label': '26"', 'price': 785000},
                                {'label': '28"', 'price': 824000},
                                {'label': '30"', 'price': 854000},
                            ],
                        },
                        {
                            'name': 'Closure / Lace Size',
                            'replaces_base_price': False,
                            'choices': standard_closures,
                        },
                        {
                            'name': 'Wigging & Styling',
                            'replaces_base_price': False,
                            'choices': ada_wigging,
                        },
                    ],
                },
            },
            {
                'category': 'Raw Hair Bundles',
                'name': '4a Aku and Light Yaki 250% Density Ultra Full (300g)',
                'description': 'Natural blow-out 4a Aku and Light Yaki texture in 250% ultra-full 300g density.',
                'price': Decimal('362000.00'),
                'stock_quantity': 16,
                'weight_grams': 300,
                'image_url': 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85',
                'customization_options': {
                    'option_groups': [
                        {
                            'name': 'Length',
                            'replaces_base_price': True,
                            'choices': aku_lengths,
                        },
                        {
                            'name': 'Closure / Lace Size',
                            'replaces_base_price': False,
                            'choices': standard_closures,
                        },
                        {
                            'name': 'Wigging & Styling',
                            'replaces_base_price': False,
                            'choices': standard_wigging,
                        },
                    ],
                },
            },
            {
                'category': 'Lace Front Wigs',
                'name': 'IfeChukwu Custom Signature Unit (6 Weeks)',
                'description': 'Bespoke IfeChukwu custom unit crafted on our 4a Aku / Light Yaki 250% density base. Takes 6 weeks for custom ventilation and construction.',
                'price': Decimal('387000.00'),
                'stock_quantity': 8,
                'weight_grams': 1000,
                'image_url': 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85',
                'customization_options': {
                    'processing_note': 'Custom Order: IfeChukwu unit takes 6 weeks',
                    'option_groups': [
                        {
                            'name': 'Length',
                            'replaces_base_price': True,
                            'choices': ifechukwu_lengths,
                        },
                        {
                            'name': 'Closure / Lace Size',
                            'replaces_base_price': False,
                            'choices': standard_closures,
                        },
                        {
                            'name': 'Wigging & Styling',
                            'replaces_base_price': False,
                            'choices': standard_wigging,
                        },
                    ],
                },
            },
            {
                'category': 'Lace Front Wigs',
                'name': 'EziUzo Bob Ready-to-Wear HD Lace Wig',
                'description': 'Ready-to-wear EziUzo coarse bob unit (1kg packaged). Choose 6x6 lace or wide 9x6 lace.',
                'price': Decimal('398000.00'),
                'stock_quantity': 10,
                'weight_grams': 1000,
                'image_url': 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=900&q=85',
                'customization_options': {
                    'option_groups': [
                        {
                            'name': 'Lace Size',
                            'replaces_base_price': True,
                            'choices': [
                                {'label': '6x6 Lace', 'price': 398000},
                                {'label': '9x6 Lace', 'price': 438000},
                            ],
                        },
                    ],
                },
            },
            {
                'category': 'Ponytails & Kids',
                'name': '4c Ponytail 150g (18")',
                'description': '18-inch 150g 4c kinky ponytail available in Standard or Super Double Drawn (SDD) fullness.',
                'price': Decimal('265500.00'),
                'stock_quantity': 20,
                'weight_grams': 300,
                'image_url': 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=900&q=85',
                'customization_options': {
                    'option_groups': [
                        {
                            'name': 'Grade',
                            'replaces_base_price': True,
                            'choices': [
                                {'label': '18" Standard (150g)',
                                 'price': 265500},
                                {'label': '18" SDD (150g)', 'price': 333000},
                            ],
                        },
                    ],
                },
            },
            {
                'category': 'Ponytails & Kids',
                'name': 'The Child Wig Style — EziUzo Kinky 10/12" (250g, 9x8 Lace)',
                'description': 'Custom child glueless unit in EziUzo Kinky 10/12" (250g) with 9x8 HD lace top (1kg packaged).',
                'price': Decimal('497000.00'),
                'stock_quantity': 6,
                'weight_grams': 1000,
                'image_url': 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85',
                'customization_options': {
                    'option_groups': [
                        {
                            'name': 'Spec',
                            'replaces_base_price': True,
                            'choices': [
                                {'label': '10/12" 250g with 9x8 Lace',
                                    'price': 497000},
                            ],
                        },
                    ],
                },
            },
        ]

        created_count = 0
        for item in products_data:
            category = category_map[item['category']]
            product, created = Product.objects.update_or_create(
                name=item['name'],
                defaults={
                    'category': category,
                    'description': item['description'],
                    'price': item['price'],
                    'stock_quantity': item['stock_quantity'],
                    'weight_grams': item['weight_grams'],
                    'customization_options': item['customization_options'],
                    'image_url': item['image_url'],
                    'is_active': True,
                },
            )
            if created:
                created_count += 1
                self.stdout.write(f'[Created] Product: {product.name}')
            else:
                self.stdout.write(f'[Updated] Product: {product.name}')

        if not PromoBanner.objects.exists():
            PromoBanner.objects.bulk_create([
                PromoBanner(
                    text="Nature's Wig Shop · Worldwide DHL Express from Onitsha & Lagos",
                    cta='Shop Raw Bundles',
                    category_slug='raw-hair-bundles',
                    order=0,
                ),
                PromoBanner(
                    text='We Accept Moniepoint, Fidelity Bank SWIFT, Western Union, MoneyGram, Sendwave & WorldRemit',
                    cta='Explore Wigs',
                    category_slug='lace-front-wigs',
                    order=1,
                ),
            ])

        if not HeroSlide.objects.exists():
            HeroSlide.objects.bulk_create([
                HeroSlide(
                    tab_label="Nature's Crown",
                    eyebrow="NATURE'S WIG SHOP · 250% DENSITY SINGLE-DONOR HAIR",
                    line1='ELEVATE YOUR',
                    line2='CROWN',
                    accent='Naturally',
                    cta_text='Shop Signature Textures',
                    category_slug='raw-hair-bundles',
                    image_url='https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1600&q=85',
                    order=0,
                ),
                HeroSlide(
                    tab_label='Custom Lace Wigs',
                    eyebrow='2X6 TO FULL LACE · CUSTOM WIGGING & COLORING',
                    line1='BESPOKE',
                    line2='HD LACE',
                    accent='Luxury',
                    cta_text='Customize Your Wig',
                    category_slug='lace-front-wigs',
                    image_url='https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1600&q=85',
                    order=1,
                ),
            ])

        self.stdout.write(
            self.style.SUCCESS(
                f'\nDone! Seeded {created_count} new items and synced Nature\'s Wig Shop catalog.'
            )
        )
