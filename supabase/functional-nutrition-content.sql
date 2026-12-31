-- Run in the Supabase SQL Editor. This updates only the functional nutrition
-- service entry and preserves all other services and saved fields.
with nutrition_copy as (
  select jsonb_build_object(
    'serviceDefaultsVersion', 3,
    'title', 'Functional Nutrition for Children | Spectrum Pathways',
    'description', 'Functional nutrition for children. Practical ideas for family meals, starting with the foods your child already likes.',
    'h1', 'Mealtimes, one small bite at a time',
    'intro', 'Functional nutrition for children. Practical ideas for family meals, starting with the foods your child already likes.',
    'points', jsonb_build_array(
      'Fussy eating',
      'Trying new foods',
      'Textures and smells',
      'Packing lunchboxes',
      'Calmer mealtimes',
      'Cooking together'
    ),
    'reassurance', '',
    'image', '/images/functional-nutrition.svg',
    'imageAlt', 'A colourful bowl of vegetables and fruit',
    'trust', '[]'::jsonb,
    'helpTitle', 'What happens at your table?',
    'helpIntro', 'Every family''s mealtimes are different. Tell us about yours and we''ll start there.',
    'help', jsonb_build_array(
      'Fussy eating',
      'Trying new foods',
      'Textures and smells',
      'Packing lunchboxes',
      'Calmer mealtimes',
      'Cooking together'
    ),
    'benefitsTitle', 'Food fits into the whole day',
    'benefits', jsonb_build_array(
      jsonb_build_object('title', 'Consult', 'text', 'We listen to your mealtime concerns and learn what matters to your family.'),
      jsonb_build_object('title', 'Review', 'text', 'Together, we explore your child’s food routines, preferences and support needs.'),
      jsonb_build_object('title', 'Plan Ready', 'text', 'We make a practical plan that fits your child and family.')
    ),
    'stepsTitle', '',
    'steps', '[]'::jsonb,
    'faqsTitle', 'Questions parents ask',
    'faqs', jsonb_build_array(
      jsonb_build_object(
        'question', 'What is functional nutrition?',
        'answer', 'It looks at how food fits your child''s whole day: their routines, their senses and what they like. It sits alongside your child''s medical care and doesn''t replace it.'
      ),
      jsonb_build_object(
        'question', 'Will my child have to eat new foods?',
        'answer', 'No. Children can look, touch and smell first, and move on when they''re ready.'
      ),
      jsonb_build_object(
        'question', 'What about allergies or a special diet?',
        'answer', 'Tell us when we talk, and keep following your doctor''s or dietitian''s advice.'
      ),
      jsonb_build_object(
        'question', 'Can we use our child''s NDIS funding?',
        'answer', 'We can work with self-managed and plan-managed NDIS plans. We are not an NDIS registered provider yet, so we can''t work with NDIA-managed plans.'
      )
    )
  ) as value
)
update public.site_content as content
set value = case
  when jsonb_typeof(content.value) = 'array' then (
    select jsonb_agg(
      case
        when service.item ->> 'slug' = 'functional-nutrition' then service.item || nutrition_copy.value
        else service.item
      end
      order by service.ordinality
    )
    from jsonb_array_elements(content.value) with ordinality as service(item, ordinality)
  )
  else jsonb_set(
    content.value,
    '{functional-nutrition}',
    coalesce(content.value -> 'functional-nutrition', '{}'::jsonb) || nutrition_copy.value,
    false
  )
end,
updated_at = now()
from nutrition_copy
where content.key = 'services'
  and case jsonb_typeof(content.value)
    when 'array' then exists (
      select 1
      from jsonb_array_elements(content.value) as service(item)
      where service.item ->> 'slug' = 'functional-nutrition'
    )
    when 'object' then content.value ? 'functional-nutrition'
    else false
  end;
