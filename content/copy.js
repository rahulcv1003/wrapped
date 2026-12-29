/*
  EVERY WORD IN THE WRAPPED LIVES IN THIS FILE.

  To change words      Edit the text between the "double quotes", save, refresh the page.
  To change questions  Each person's own questions are under "people", by name.
  To hide a screen     Change  on: true  to  on: false.
  To reorder screens   In "personal" or "guest", move a whole block, from its { to its }, up or down.
  To hide a line       Make it empty: ""

  {likeThis}           Filled in from the data. Move it or delete it, but keep the spelling.
                       What each one means is listed at the very end of this file.
  A quote mark inside a sentence: use curly ones “ ” so the file does not break.
  Keep the comma at the end of each line.

  The order people see:  "everyone" (the opening), "name", "hello", "personal" and "closing".
  Someone who isn't on the list sees "guest" instead of the personal part.
  The thank-you and the links are under "closing". Who is in it at all is in data/cast.js.
*/

window.WRAPPED_COPY = {

  // For everybody, before they say who they are.
  everyone: [
    {
      id: "cover", on: true,
      dots: "20|26", // spelled out in balls. Letters and digits only. A phone starts a new line at |
      headline: "Wrapped",
      body: "A look back at our year together.",
      note: "Best with the sound on."
    }
  ],

  // Then the name.
  name: {
    headline: "Now, your Wrapped",
    body: "Who’s this?",
    label: "Your name",
    devs: "Tilicho",
    freyr: "Freyr",
    noMatch: "I don’t have that name. Try another spelling.",
    guest: "I’m not on the list"
  },

  // Right after the name. The headline is their name, as large as it fits.
  hello: {
    id: "hello", on: true,
    body: "This part is about the two of us.",
    balls: "Each ball is one thing we worked on together." // not shown when there are only a few
  },

  // Everything after that, in this order. "quiz: true" means it is a question.
  // Each { id: "own" } takes the next questions from "people" below: "take" says how many.
  // A screen is skipped when there isn't enough for a clear or kind answer.
  personal: [
    { id: "own", on: true, take: 1 },
    {
      id: "first", on: true, quiz: true,
      ask: "Which of these did we work on first?",
      answer: "That was in {firstMonth}."
    },
    {
      id: "count", on: true, quiz: true,
      ask: "How many things did we work on together, {name}?",
      answer: "{tasks}. Thank you for all of them."
    },
    { id: "own", on: true, take: 1 },
    {
      id: "month", on: true, quiz: true,
      ask: "Which month did we work together the most?",
      answer: "{busyMonth}. We started {monthTasks} things together that month."
    },
    {
      id: "busiest", on: true,
      headline: "{busyTasks} things in one week",
      body: "The week of {busyWeek} was our busiest."
    },
    { id: "own", on: true, take: 1 },
    {
      id: "theme", on: true, quiz: true,
      ask: "What did we work on the most together?",
      answer: "{theme}."
    },
    {
      id: "genres", on: true,
      headline: "What we worked on the most",
      body: "The areas we worked on together."
    },
    { id: "own", on: true, take: 1 },
    {
      id: "months", on: true, quiz: true,
      ask: "In how many months of this year did we work together?",
      answer: "{activeMonths} out of 12."
    },
    { id: "own", on: true, take: 9 },
    {
      id: "words", on: true,
      headline: "Our words of the year",
      body: "The words that came up the most in our work.",
      // Words left out, in the singular.
      skip: "the for and in on of to with from at by after before when not no new only all an as is into up part one per without phase fix bug issue update change flow logic modification up or can it non number name case jan samarth"
    },
    {
      // One thing from each month with this person.
      id: "timeline", on: true,
      headline: "Our year together",
      body: "One thing from each month."
    },
    {
      // For people with up to six shared tasks.
      id: "few", on: true,
      headline: "What we worked on",
      body: "The things we did together."
    },
    {
      // Only for the developers in the top five.
      id: "devs", on: true,
      headline: "You’re in my top five developers",
      topDev: "You’re my number one developer",
      body: "By how many things we worked on together."
    },
    {
      id: "band", on: true,
      above: "My go-to person for",
      headline: "{role}",
      share: "You were on {roleTasks} of the {allTasks} things I did for this. Thank you."
    },
    {
      id: "list", on: true,
      headline: "All our work",
      body: "Everything we worked on, in order."
    },
    {
      id: "card", on: true,
      headline: "Your card",
      body: "",
      save: "Save as a picture",
      file: "{name} Wrapped 2026",
      title: "Wrapped 2026",
      together: "Worked on", genre: "Top area", month: "Busiest month", band: "My go-to for", since: "When"
    }
  ],

  // The questions made for one person. "task" is the id, in data/tasks.js, of the work it is about.
  // Add, remove or reword any of them. "right" must match one of the options exactly.
  // "note" is optional: write a few words for that person and they appear on the last screen.
  people: {
    "anchal": {
      note: "",
      questions: [
        {
          task: "t-no-credit-note-for-dues-under-rs1",
          ask: "What is the smallest amount we made a rule for, Anchal?",
          options: ["₹1", "₹10", "₹100", "₹1,000"],
          right: "₹1",
          answer: "If less than ₹1 is due, no credit note is sent."
        },
        {
          task: "t-heic-images-in-project-tracker-documents",
          ask: "Which photo type did we get working in the project tracker?",
          options: ["TIFF", "GIF", "BMP", "HEIC"],
          right: "HEIC",
          answer: "iPhone photos, that is."
        },
        {
          task: "t-google-ads-lead-source-integration",
          ask: "Which lead source did we connect in October?",
          options: ["Google Ads", "YouTube", "JustDial", "LinkedIn"],
          right: "Google Ads",
          answer: "We brought Google Ads leads in."
        },
        {
          task: "t-reliance-insurance-integration",
          ask: "Which insurance company did we integrate with?",
          options: ["Tata AIG", "Reliance", "LIC", "HDFC Ergo"],
          right: "Reliance",
          answer: "That was in July."
        },
        {
          task: "t-customers-can-t-refer-their-own-project",
          ask: "Who can’t you refer in our referral programme?",
          options: ["Yourself", "Your neighbour", "Your in-laws", "Your landlord"],
          right: "Yourself",
          answer: "You can’t refer your own project."
        }
      ]
    },
    "divyanshu": {
      note: "",
      questions: [
        {
          task: "t-new-freyr-energy-logo-everywhere",
          ask: "What did we change everywhere in November, Divyanshu?",
          options: ["The Freyr logo", "The login page", "The menu", "The font"],
          right: "The Freyr logo",
          answer: "The new Freyr Energy logo went everywhere."
        },
        {
          task: "t-showcase-homes-at-the-proposal-stage",
          ask: "What did we add to proposals in August?",
          options: ["Customer videos", "Drone photos", "Showcase homes", "Star ratings"],
          right: "Showcase homes",
          answer: "Real homes, right at the proposal stage."
        },
        {
          task: "t-21-day-custom-structure-clause",
          ask: "How many days did we write into the custom structure clause?",
          options: ["7 days", "14 days", "21 days", "30 days"],
          right: "21 days",
          answer: "The 21-day clause, from September."
        },
        {
          task: "t-decentro-integration-phase-2-penny-drop",
          ask: "Which company did we use for the penny drop?",
          options: ["Cashfree", "Decentro", "Paytm", "Razorpay"],
          right: "Decentro",
          answer: "That was phase 2, in November."
        },
        {
          task: "t-remove-payment-qr-codes-from-the-po",
          ask: "What did we take out of the PO in December?",
          options: ["The customer’s photo", "The warranty page", "Payment QR codes", "The signature box"],
          right: "Payment QR codes",
          answer: "No more payment QR codes in the PO."
        }
      ]
    },
    "aditya": {
      note: "",
      questions: [
        {
          task: "t-zero-advance-for-jan-samarth-up-to-3-kw",
          ask: "Up to what size was the zero advance for Jan Samarth, Aditya?",
          options: ["1 kW", "3 kW", "5 kW", "10 kW"],
          right: "3 kW",
          answer: "Zero advance, up to 3 kW."
        },
        {
          task: "t-no-spaces-in-consumer-and-nss-application-numbers",
          ask: "What did we ban from consumer numbers?",
          options: ["Capital letters", "Spaces", "The number 13", "Zeros"],
          right: "Spaces",
          answer: "No spaces allowed."
        },
        {
          task: "t-120-month-tenure-and-editable-tenure-at-sanction",
          ask: "Which loan tenure did we add in February?",
          options: ["60 months", "90 months", "120 months", "240 months"],
          right: "120 months",
          answer: "That is ten years."
        },
        {
          task: "t-geo-tagged-photo-in-tfr-documents",
          ask: "What kind of photo did we add to the TFR documents?",
          options: ["360-degree", "Drone", "Black and white", "Geo-tagged"],
          right: "Geo-tagged",
          answer: "A photo that says where it was taken."
        },
        {
          task: "t-international-numbers-on-fep",
          ask: "Which phone numbers did we add to FEP?",
          options: ["Toll-free", "International", "Satellite", "Landline"],
          right: "International",
          answer: "FEP went international."
        }
      ]
    },
    "naidu": {
      note: "",
      questions: [
        {
          task: "t-dbs-account-details-in-the-po",
          ask: "Which bank’s details did we add to the PO in January, Naidu?",
          options: ["SBI", "Axis", "ICICI", "DBS"],
          right: "DBS",
          answer: "DBS account details, in January."
        },
        {
          task: "t-odisha-as-a-serviceable-state",
          ask: "Which new state did we add in September?",
          options: ["Goa", "Punjab", "Odisha", "Assam"],
          right: "Odisha",
          answer: "Odisha became a serviceable state."
        },
        {
          task: "t-watermark-in-the-po",
          ask: "What did we add to the PO in August?",
          options: ["A cover photo", "A map", "A watermark", "A barcode"],
          right: "A watermark",
          answer: "The PO got its own watermark."
        },
        {
          task: "t-kerala-e-bill-accepted-for-two-months",
          ask: "Which state’s e-bills did we start accepting for two months?",
          options: ["Kerala", "Telangana", "Gujarat", "Odisha"],
          right: "Kerala",
          answer: "That was in November."
        },
        {
          task: "t-sprinkler-warranty-in-po-proposal-and-dpr",
          ask: "Which warranty did we add in December?",
          options: ["Sprinklers", "Ladders", "Batteries", "Cables"],
          right: "Sprinklers",
          answer: "It went into the PO, the proposal and the DPR."
        }
      ]
    },
    "dinesh": {
      note: "",
      questions: [
        {
          task: "t-no-credit-note-for-dues-under-rs1",
          ask: "What is the smallest amount we made a rule for, Dinesh?",
          options: ["₹1", "₹10", "₹100", "₹1,000"],
          right: "₹1",
          answer: "If less than ₹1 is due, no credit note is sent."
        },
        {
          task: "t-showcase-homes-at-the-proposal-stage",
          ask: "What did we add to proposals in August?",
          options: ["Showcase homes", "Star ratings", "Customer videos", "Drone photos"],
          right: "Showcase homes",
          answer: "Real homes, right at the proposal stage."
        },
        {
          task: "t-leads-export-beyond-30-days",
          ask: "The leads export used to stop at how many days?",
          options: ["7 days", "15 days", "30 days", "90 days"],
          right: "30 days",
          answer: "In September we went beyond that."
        },
        {
          task: "t-all-crons-moved-to-a-separate-server",
          ask: "What got its own server in November?",
          options: ["The emails", "The exports", "The photos", "The CRONs"],
          right: "The CRONs",
          answer: "All the CRONs moved to a separate server."
        },
        {
          task: "t-move-data-from-s3-to-glacier-instant",
          ask: "Where did we plan to move our S3 data?",
          options: ["Google Drive", "A pen drive", "Dropbox", "Glacier"],
          right: "Glacier",
          answer: "Glacier Instant, to be exact."
        }
      ]
    },
    "jayasri": {
      note: "",
      questions: [
        {
          task: "t-fep-linked-directly-to-zoho-books",
          ask: "What did we link FEP to in March, Jayasri?",
          options: ["Tally", "Zoho Books", "Excel", "SAP"],
          right: "Zoho Books",
          answer: "Directly, with nothing in between."
        },
        {
          task: "t-project-tracking-link-in-whatsapp-messages",
          ask: "What did we add to our WhatsApp messages in April?",
          options: ["A birthday wish", "A voice note", "A project tracking link", "A sticker"],
          right: "A project tracking link",
          answer: "So customers could follow their own project."
        },
        {
          task: "t-loan-process-in-parallel-with-site-survey",
          ask: "What did we run side by side with the loan process?",
          options: ["The final payment", "The installation", "The inspection", "The site survey"],
          right: "The site survey",
          answer: "Two steps at the same time, from May."
        },
        {
          task: "t-auto-dial-for-tc1",
          ask: "What did we work on for TC1 in October?",
          options: ["Auto-dial", "Voice notes", "Video calls", "Auto-reply"],
          right: "Auto-dial",
          answer: "No more typing in numbers."
        },
        {
          task: "t-google-ads-lead-source-integration",
          ask: "Which lead source did we connect in October?",
          options: ["JustDial", "LinkedIn", "YouTube", "Google Ads"],
          right: "Google Ads",
          answer: "We brought Google Ads leads in."
        }
      ]
    },
    "murali-krishna": {
      note: "",
      questions: [
        {
          task: "t-reslink-survey-tool-integration",
          ask: "Which survey tool did we integrate in June, Murali?",
          options: ["Typeform", "Google Forms", "SurveyMonkey", "Reslink"],
          right: "Reslink",
          answer: "The Reslink survey tool."
        },
        {
          task: "t-solar-apis-shadow-3d-design-and-routes",
          ask: "Which of these were the solar APIs for?",
          options: ["3D design", "Weather news", "Moon phases", "Cricket scores"],
          right: "3D design",
          answer: "Shadow, 3D design and routes."
        },
        {
          task: "t-heic-images-in-project-tracker-documents",
          ask: "Which photo type did we get working in the project tracker?",
          options: ["HEIC", "GIF", "BMP", "TIFF"],
          right: "HEIC",
          answer: "iPhone photos, that is."
        },
        {
          task: "t-new-freyr-energy-logo-everywhere",
          ask: "What did we change everywhere in November?",
          options: ["The font", "The menu", "The Freyr logo", "The login page"],
          right: "The Freyr logo",
          answer: "The new Freyr Energy logo went everywhere."
        },
        {
          task: "t-block-reversed-dates-in-exports",
          ask: "What did we block in exports in November?",
          options: ["Weekends", "Reversed dates", "Emojis", "Long names"],
          right: "Reversed dates",
          answer: "The end date can’t come before the start date."
        }
      ]
    },
    "nazziia": {
      note: "",
      questions: [
        {
          task: "t-no-spaces-in-consumer-and-nss-application-numbers",
          ask: "What did we ban from consumer numbers, Nazziia?",
          options: ["The number 13", "Capital letters", "Zeros", "Spaces"],
          right: "Spaces",
          answer: "No spaces allowed."
        },
        {
          task: "t-120-month-tenure-and-editable-tenure-at-sanction",
          ask: "Which loan tenure did we add in February?",
          options: ["60 months", "90 months", "120 months", "240 months"],
          right: "120 months",
          answer: "That is ten years."
        },
        {
          task: "t-expire-external-links-when-a-project-is-lost",
          ask: "What did we want to expire when a project is lost?",
          options: ["The login", "The external links", "The warranty", "The coffee"],
          right: "The external links",
          answer: "That was in February."
        },
        {
          task: "t-script-to-move-projects-to-won",
          ask: "Where did our December script move projects?",
          options: ["To On hold", "To Survey", "To WON", "To Archive"],
          right: "To WON",
          answer: "A good way to end the year."
        }
      ]
    },
    "siddhant": {
      note: "",
      questions: [
        {
          task: "t-referral-bonus-tracking-and-whatsapp-updates",
          ask: "What did we track for referrals in March, Siddhant?",
          options: ["Birthdays", "Distance", "Star ratings", "Bonuses"],
          right: "Bonuses",
          answer: "With updates over WhatsApp."
        },
        {
          task: "t-solar-apis-shadow-3d-design-and-routes",
          ask: "Which of these were the solar APIs for?",
          options: ["3D design", "Weather news", "Moon phases", "Cricket scores"],
          right: "3D design",
          answer: "Shadow, 3D design and routes."
        },
        {
          task: "t-testing-automation",
          ask: "What did we work on automating in June?",
          options: ["Attendance", "Testing", "Lunch orders", "Birthday wishes"],
          right: "Testing",
          answer: "Lunch orders are still manual."
        },
        {
          task: "t-meta-and-wordpress-integration",
          ask: "Which two did we work on connecting in July?",
          options: ["Meta and WordPress", "Google and Shopify", "LinkedIn and Wix", "X and Medium"],
          right: "Meta and WordPress",
          answer: "That was in July."
        }
      ]
    },
    "chetan": {
      note: "",
      questions: [
        {
          task: "t-claude-skills",
          ask: "Which skills did we work on in September, Chetan?",
          options: ["Cricket skills", "Excel skills", "Cooking skills", "Claude skills"],
          right: "Claude skills",
          answer: "Cricket would have been fun too."
        },
        {
          task: "t-usage-dashboards-for-recent-features",
          ask: "What were our dashboards in September about?",
          options: ["The weather", "Stock prices", "How features are used", "Office attendance"],
          right: "How features are used",
          answer: "Usage dashboards for our recent features."
        },
        {
          task: "t-backfilling-by-teams-instead-of-scripts",
          ask: "Who did we want to do the backfilling, instead of scripts?",
          options: ["The customers", "The vendors", "The robots", "The teams"],
          right: "The teams",
          answer: "That was in August."
        }
      ]
    },
    "savitha": {
      note: "",
      questions: [
        {
          task: "t-fep-linked-directly-to-zoho-books",
          ask: "What did we link FEP to in March, Savitha?",
          options: ["Zoho Books", "SAP", "Tally", "Excel"],
          right: "Zoho Books",
          answer: "Directly, with nothing in between."
        },
        {
          task: "t-restrict-duplicate-invoices",
          ask: "What did we stop from being created twice?",
          options: ["Invoices", "Holidays", "Leads", "Passwords"],
          right: "Invoices",
          answer: "One invoice is enough."
        },
        {
          task: "t-zoho-books-credit-note-flow-fix",
          ask: "Which note did we fix in Zoho Books?",
          options: ["The sticky note", "The credit note", "The voice note", "The bank note"],
          right: "The credit note",
          answer: "That was in June."
        }
      ]
    },
    "alok": {
      note: "",
      questions: [
        {
          task: "t-credit-fair-api-closure",
          ask: "Which API did we work on closing in December, Alok?",
          options: ["Credit Fair", "Google Ads", "Exotel", "Decentro"],
          right: "Credit Fair",
          answer: "A good way to end the year."
        }
      ]
    },
    "sahu": {
      note: "",
      questions: [
        {
          task: "t-design-one-project-at-a-time",
          ask: "How many projects should design take up at a time, Sahu?",
          options: ["One", "Two", "Five", "Ten"],
          right: "One",
          answer: "One project at a time. Good advice for all of us."
        }
      ]
    }
  },

  // For someone who isn't on the list. People with very little shared work also see "hits".
  guest: [
    {
      id: "legend", on: true,
      headline: "Everything we worked on",
      body: "Each ball is one thing we worked on. The colour shows the developer. A bigger ball means more people worked on it."
    },
    {
      id: "peak", on: true, quiz: true,
      ask: "Which was our busiest month?",
      answer: "{peakMonth}. We started {peakTasks} new things that month."
    },
    {
      // One thing from each month. "task" is its id in data/tasks.js, "say" is how it reads here.
      id: "hits", on: true,
      headline: "One thing from each month",
      body: "Remember these?",
      picks: [
        { task: "t-zero-advance-for-jan-samarth-up-to-3-kw", say: "Zero advance for Jan Samarth" },
        { task: "t-referral-bonus-tracking-and-whatsapp-updates", say: "Referral bonus tracking" },
        { task: "t-project-cancellation-and-refund-automation", say: "Automatic refunds" },
        { task: "t-stalled-project-nudges", say: "Reminders for stalled projects" },
        { task: "t-loan-process-in-parallel-with-site-survey", say: "Loans and site surveys together" },
        { task: "t-reslink-survey-tool-integration", say: "Reslink survey tool" },
        { task: "t-credit-fair-api-integration", say: "Credit Fair integration" },
        { task: "t-showcase-homes-at-the-proposal-stage", say: "Showcase homes in proposals" },
        { task: "t-odisha-as-a-serviceable-state", say: "Starting in Odisha" },
        { task: "t-google-ads-lead-source-integration", say: "Leads from Google Ads" },
        { task: "t-new-freyr-energy-logo-everywhere", say: "New Freyr logo" },
        { task: "t-sprinkler-warranty-in-po-proposal-and-dpr", say: "Sprinkler warranty" }
      ]
    }
  ],

  verdict: { right: "That’s right.", wrong: "Not quite." },

  // What someone was the go-to person for, by the area of work that was most theirs.
  band: {
    "Proposals, POs and pricing":         { role: "Proposals", why: "Thank you for all your help with this." },
    "Loans and lenders":                  { role: "Loans", why: "Thank you for all your help with this." },
    "Leads and telecalling":              { role: "Leads", why: "Thank you for all your help with this." },
    "Cancellations and refunds":          { role: "Refunds", why: "Thank you for all your help with this." },
    "Design, survey and site":            { role: "Site surveys", why: "Thank you for all your help with this." },
    "Referrals and customer touchpoints": { role: "Referrals", why: "Thank you for all your help with this." },
    "Reports, dashboards and exports":    { role: "Reports", why: "Thank you for all your help with this." },
    "Integrations":                       { role: "Integrations", why: "Thank you for all your help with this." },
    "QB tools and under the hood":        { role: "QB tools", why: "Thank you for all your help with this." },
    "Sales, targets and WON":             { role: "Sales", why: "Thank you for all your help with this." }
  },

  // The last screen.
  closing: {
    on: true,
    dots: "Thank |you", // spelled out in balls
    headline: "This wouldn’t be possible without you",
    body: "Thank you, guys.",
    you: "And you especially, {name}.",
    above: "Let’s stay in touch",
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/rahul-c-v-63ba8a234/" },
      { label: "WhatsApp", url: "https://wa.me/919362217317" },
      { label: "Instagram", url: "https://www.instagram.com/sircvrahul/" },
      { label: "Email", url: "mailto:rahulcv1003@gmail.com" },
      { label: "X", url: "https://x.com/sircvrahul" },
      { label: "Spotify", url: "https://open.spotify.com/user/974ieuask270470cgrdgps6dy" },
      { label: "Snapchat", url: "https://www.snapchat.com/add/sircvrahul" },
      { label: "GitHub", url: "https://github.com/rahulcv1003" }
    ],
    all: { label: "All my links", url: "https://rahulcv1003.github.io/links/" }
  },

  // Buttons and labels.
  settings: {
    pageTitle: "Wrapped 2026",
    start: "Play",
    next: "Next",
    back: "Back",
    skip: "Skip",
    restart: "Play again",
    changeName: "Change name",
    ourTasks: "Our tasks",
    close: "Close",
    yourPick: "your pick",
    musicOn: "Music is on",
    musicOff: "Music is off",
    musicVolume: 0.8, // from 0 to 1
    task: "thing", tasks: "things",
    withWord: "with", alsoWith: "also with", and: "and", others: "others", other: "other",
    to: "to",
    noData: "The task data did not load. Check that data/tasks.js is in the folder.",
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  }
};

/*
  WHAT THE PLACEHOLDERS MEAN

  About one person
  name            the person                              tasks            tasks shared with Rahul
  busyMonth       month they started the most together    firstMonth       month of the first one
  monthTasks      how many that was                       theme            the area they shared most of
  busyWeek        week with most going on, "18 August"    busyTasks        how many that was
  activeMonths    months with shared work                 month            the month of the first or latest one
  role            what they were the go-to for            roleTasks        shared tasks in that area
  allTasks        all tasks in that area

  About everyone
  peakMonth / peakTasks  month with the most new tasks, and how many
*/
