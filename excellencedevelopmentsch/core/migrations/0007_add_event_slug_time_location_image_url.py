from django.db import migrations, models
from django.utils.text import slugify


def populate_event_slugs(apps, schema_editor):
    Event = apps.get_model('core', 'Event')
    seen = set()
    for event in Event.objects.order_by('id'):
        base = slugify(event.title) or f'event-{event.pk}'
        slug = base
        counter = 1
        while slug in seen:
            slug = f'{base}-{counter}'
            counter += 1
        seen.add(slug)
        event.slug = slug
        event.save(update_fields=['slug'])


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0006_add_news_image_created_at_gallery_image_url'),
    ]

    operations = [
        migrations.AddField(
            model_name='event',
            name='image_url',
            field=models.URLField(blank=True, help_text='Banner image URL for the event detail page'),
        ),
        migrations.AddField(
            model_name='event',
            name='location',
            field=models.CharField(blank=True, help_text='Venue or location of the event', max_length=200),
        ),
        # Add slug WITHOUT any index so no _like index is pre-created
        migrations.AddField(
            model_name='event',
            name='slug',
            field=models.CharField(blank=True, max_length=220, default=''),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='event',
            name='time',
            field=models.CharField(blank=True, help_text='e.g. 9:00 AM \u2013 3:00 PM', max_length=50),
        ),
        # Populate slugs for all existing rows
        migrations.RunPython(populate_event_slugs, migrations.RunPython.noop),
        # Now apply the full SlugField with unique=True (creates both unique + _like indexes)
        migrations.AlterField(
            model_name='event',
            name='slug',
            field=models.SlugField(blank=True, max_length=220, unique=True),
        ),
    ]
