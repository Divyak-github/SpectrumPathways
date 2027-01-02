-- The seven supplied guides were confirmed reviewed before publication.
insert into public.parent_guides
  (slug, title, topic, summary, introduction, tips, note, checklist, image, image_alt, share_image, month, position, visible)
select slug, title, topic, summary, introduction, tips, note, checklist, image, image_alt, share_image,
  to_char(current_date, 'FMMonth YYYY'), position, visible
from jsonb_to_recordset($guides$[
  {
    "slug": "just-had-a-diagnosis-start-with-three-small-steps",
    "title": "Just had a diagnosis? Start with three small steps",
    "topic": "Starting out",
    "summary": "You don’t have to work it all out this week. Here’s a gentle place to begin.",
    "introduction": "The first weeks can bring a lot of papers, phone calls and advice. None of it has to be sorted today. These three steps can help you feel a little more in front of it.",
    "tips": [
      {
        "title": "Put every paper in one place",
        "text": "Use one folder, or take a photo of each page. You’ll be asked for the same reports more than once, so this saves you time later."
      },
      {
        "title": "Write down your questions",
        "text": "Keep a list on your phone and add to it when something pops into your head. Take it to your next appointment."
      },
      {
        "title": "Choose one thing for now",
        "text": "Think about the part of the day that feels hardest. Start there, and let the rest wait."
      }
    ],
    "note": "",
    "checklist": [
      "Reports in one folder",
      "Questions saved on my phone",
      "One thing to work on first",
      "One person I can talk to"
    ],
    "image": "/images/parent-guides-pictures/first-steps.svg",
    "image_alt": "Three numbered stepping stones leading to a flag",
    "share_image": "/images/parent-guides-pictures/first-steps.png",
    "position": 0,
    "visible": true
  },
  {
    "slug": "what-to-take-to-your-first-appointment",
    "title": "What to take to your first appointment",
    "topic": "Starting out",
    "summary": "A short list, so you can walk in feeling ready.",
    "introduction": "You don’t need to prepare a speech. A few simple things can help the therapist get to know your child, and help your child feel comfortable.",
    "tips": [
      {
        "title": "Bring the reports you have",
        "text": "Letters from your doctor, school or other therapists are all helpful. If you don’t have any, that’s fine too."
      },
      {
        "title": "Bring something familiar",
        "text": "A favourite toy, a snack or headphones can make a new place feel easier."
      },
      {
        "title": "Tell us about a good day",
        "text": "What your child loves is just as useful to know as what they find hard."
      }
    ],
    "note": "",
    "checklist": [
      "Reports and letters",
      "My list of questions",
      "A favourite toy or comfort item",
      "A snack and a drink"
    ],
    "image": "/images/parent-guides-pictures/first-appointment.svg",
    "image_alt": "A bag packed with papers, a drink bottle and a teddy beside it",
    "share_image": "/images/parent-guides-pictures/first-appointment.png",
    "position": 1,
    "visible": true
  },
  {
    "slug": "make-a-picture-plan-for-busy-mornings",
    "title": "Make a picture plan for busy mornings",
    "topic": "At home",
    "summary": "Four small pictures can save a lot of reminding.",
    "introduction": "Some children find it easier to see what comes next than to hear it. A picture plan shows the morning one step at a time.",
    "tips": [
      {
        "title": "Pick four steps",
        "text": "Start small. Get dressed, eat breakfast, brush teeth and pack your bag is plenty."
      },
      {
        "title": "Use pictures your child knows",
        "text": "Photos of their own clothes and toothbrush work well. Drawings are fine too."
      },
      {
        "title": "Let your child move the pictures",
        "text": "Turn a card over, or move it to a “done” pocket. Finishing a step should feel good."
      }
    ],
    "note": "",
    "checklist": [
      "Four steps chosen",
      "Pictures printed or drawn",
      "Hung where my child can reach",
      "A “done” pocket ready"
    ],
    "image": "/images/parent-guides-pictures/morning-plan.svg",
    "image_alt": "Four picture cards on a string: sunrise, shirt, toothbrush and school bag",
    "share_image": "/images/parent-guides-pictures/morning-plan.png",
    "position": 2,
    "visible": true
  },
  {
    "slug": "five-ways-to-take-the-pressure-off-mealtimes",
    "title": "Five ways to take the pressure off mealtimes",
    "topic": "At home",
    "summary": "Small changes that can make the table a nicer place to be.",
    "introduction": "Lots of children are careful about food. Taking the pressure off can help everyone enjoy sitting down together.",
    "tips": [
      {
        "title": "Keep one food they know",
        "text": "Put something your child usually eats on the table at every meal."
      },
      {
        "title": "Make new foods small",
        "text": "A tiny piece on a separate plate is enough. Looking at it or touching it counts."
      },
      {
        "title": "Talk about other things",
        "text": "Chat about the day instead of who has eaten what."
      },
      {
        "title": "Invite them to help",
        "text": "Washing, stirring and serving are easy ways to be around food."
      },
      {
        "title": "End on time",
        "text": "Finish the meal calmly, even if there’s food left."
      }
    ],
    "note": "Talk to your doctor if your child is losing weight, chokes or gags often, or eats very few foods.",
    "checklist": [
      "One familiar food at each meal",
      "Tiny portions of new foods",
      "No need to finish the plate",
      "A job for my child to do"
    ],
    "image": "/images/parent-guides-pictures/calmer-mealtimes.svg",
    "image_alt": "A small plate of colourful food with a drink and a fork",
    "share_image": "/images/parent-guides-pictures/calmer-mealtimes.png",
    "position": 3,
    "visible": true
  },
  {
    "slug": "five-things-worth-telling-your-childs-teacher",
    "title": "Five things worth telling your child’s teacher",
    "topic": "At school",
    "summary": "One page that helps the whole school year go more smoothly.",
    "introduction": "You know your child best. A short note at the start of term helps their teacher get to know them sooner.",
    "tips": [
      {
        "title": "What they love",
        "text": "A favourite topic is a great way to start a conversation."
      },
      {
        "title": "What can be hard",
        "text": "Noise, waiting, changes in the day or messy play, for example."
      },
      {
        "title": "What the early signs look like",
        "text": "Say what your child does when things are getting too much."
      },
      {
        "title": "What helps",
        "text": "A quiet corner, a drink of water or a short walk."
      },
      {
        "title": "How to reach you",
        "text": "Agree on the easiest way to share news, good and bad."
      }
    ],
    "note": "",
    "checklist": [
      "What my child loves",
      "What can be hard",
      "What helps",
      "Best way to reach me"
    ],
    "image": "/images/parent-guides-pictures/talk-to-teacher.svg",
    "image_alt": "A classroom board with a speech bubble and heart, books and fruit",
    "share_image": "/images/parent-guides-pictures/talk-to-teacher.png",
    "position": 4,
    "visible": true
  },
  {
    "slug": "three-ways-to-manage-ndis-funding",
    "title": "Three ways to manage NDIS funding",
    "topic": "NDIS",
    "summary": "Self, plan or NDIA-managed? Here’s what each one means.",
    "introduction": "How your child’s plan is managed decides who pays the bills and which providers you can use. You can also mix the three.",
    "tips": [
      {
        "title": "Self-managed",
        "text": "You pay providers, make the claims and keep the records. For most supports, you can choose registered or unregistered providers."
      },
      {
        "title": "Plan-managed",
        "text": "A registered plan manager pays the bills and keeps the records for you. For most supports, you can still choose registered or unregistered providers."
      },
      {
        "title": "NDIA-managed",
        "text": "The NDIA pays your providers. You can only use NDIS registered providers."
      }
    ],
    "note": "Spectrum Pathways can work with self-managed and plan-managed plans. We are not an NDIS registered provider yet, so we can’t work with NDIA-managed plans.",
    "checklist": [
      "I know how our plan is managed",
      "I know who pays the bills",
      "I’ve asked providers if they’re registered",
      "I know when our plan ends"
    ],
    "image": "/images/parent-guides-pictures/three-ways.svg",
    "image_alt": "Three numbered cards: one person, two people and an office building",
    "share_image": "/images/parent-guides-pictures/three-ways.png",
    "position": 5,
    "visible": true
  },
  {
    "slug": "getting-ready-for-an-ndis-meeting",
    "title": "Getting ready for an NDIS meeting",
    "topic": "NDIS",
    "summary": "What to gather, what to say and what to ask.",
    "introduction": "It helps to arrive with real examples from everyday life. You don’t need perfect words.",
    "tips": [
      {
        "title": "Describe an ordinary day",
        "text": "Write down where your child needs help, from waking up to going to bed."
      },
      {
        "title": "Gather recent reports",
        "text": "Ask your child’s doctor and therapists for up-to-date letters before the meeting."
      },
      {
        "title": "Bring your own questions",
        "text": "Ask what happens next, when you’ll hear back and who to call if something looks wrong."
      }
    ],
    "note": "NDIS rules are changing for some young children. Check ndis.gov.au for the latest before your meeting.",
    "checklist": [
      "Notes from an ordinary day",
      "Recent reports",
      "My questions",
      "Someone to come with me"
    ],
    "image": "/images/parent-guides-pictures/ndis-meeting.svg",
    "image_alt": "A calendar with one day ticked, sitting on a folder beside a warm drink",
    "share_image": "/images/parent-guides-pictures/ndis-meeting.png",
    "position": 6,
    "visible": true
  }
]$guides$::jsonb)
  as g(slug text, title text, topic text, summary text, introduction text, tips jsonb, note text, checklist jsonb,
       image text, image_alt text, share_image text, position integer, visible boolean)
on conflict (slug) do nothing;
