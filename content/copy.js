/*
  EVERY WORD IN THE WRAPPED LIVES IN THIS FILE.

  To change words      Edit the text between the "double quotes", save, refresh the page.
  To hide a screen     Change  on: true  to  on: false.
  To reorder screens   In "everyone", "quiz" and "personal", move a whole block, from its { to its }, up or down.
  To hide a line       Make it empty: ""

  {likeThis}           Filled in from the data. Move it or delete it, but keep the spelling.
                       What each one means is listed at the very end of this file.
  A quote mark inside a sentence: use curly ones “ ” so the file does not break.
  Keep the comma at the end of each line.

  The order people see:  "everyone" (the shared year, the trivia and the ranking), then "name",
  "hello", then "quiz" (questions about that person), "personal" (their own stats) and "closing".
  The thank-you and the links are under "closing". Who is in it at all is in data/cast.js.
*/

window.WRAPPED_COPY = {

  // For everybody, before they say who they are. Screens with "quiz: true" are questions.
  everyone: [
    {
      id: "cover", on: true,
      dots: "20|26", // spelled out in balls. Letters and digits only. A phone starts a new line at |
      headline: "Wrapped",
      body: "A look back at our year together.",
      note: "Best with the sound on."
    },
    {
      id: "legend", on: true,
      headline: "Everything we worked on",
      body: "Each ball is one thing we worked on. The colour shows the developer. A bigger ball means more people worked on it."
    },
    {
      id: "cast", on: true,
      headline: "The team",
      body: "The people I worked with this year."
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
    },
    {
      // A question typed out in full. "task" is the id, in data/tasks.js, of the task it is about.
      id: "rupee", on: true, quiz: true,
      task: "t-no-credit-note-for-dues-under-rs1",
      ask: "What is the smallest amount we made a rule for?",
      options: ["₹1", "₹10", "₹100", "₹1,000"],
      right: "₹1",
      answer: "₹1. If less than that is due, no credit note is sent."
    },
    {
      id: "genre", on: true, quiz: true,
      ask: "What did we work on the most?",
      answer: "{genre}."
    },
    {
      id: "themes", on: true,
      headline: "What we worked on the most",
      body: "The areas we spent the year on."
    },
    {
      id: "words", on: true,
      headline: "Words we used the most",
      body: "From the names of the things we worked on.",
      // Words left out, in the singular.
      skip: "the for and in on of to with from at by after before when not no new only all an as is into up part one per without phase fix bug issue update change flow logic modification up or can it"
    },
    {
      id: "real", on: true, quiz: true,
      task: "t-no-spaces-in-consumer-and-nss-application-numbers",
      ask: "Which one of these did we really build?",
      options: ["A ban on spaces in consumer numbers", "A snooze button for approvals", "Birthday reminders for inverters", "Dark mode for quotations"],
      right: "A ban on spaces in consumer numbers",
      answer: "We built the ban on spaces. The other three are made up."
    },
    {
      id: "refer", on: true, quiz: true,
      task: "t-customers-can-t-refer-their-own-project",
      ask: "Who can’t you refer in our referral programme?",
      options: ["Yourself", "Your neighbour", "Your landlord", "Your in-laws"],
      right: "Yourself",
      answer: "You can’t refer your own project."
    },
    {
      // Outside names we connected to. Each one gets a ball.
      id: "guests", on: true,
      headline: "Names we worked with",
      body: "Tools and partners from this year.",
      names: ["Decentro", "Exotel", "Credit Fair", "Google Ads", "Zoho People", "Reslink", "Meta", "WordPress", "Gupshup"]
    },
    {
      id: "duo", on: true, quiz: true,
      ask: "Which two people worked together the most?",
      answer: "{duo}. They worked on {duoTasks} things together."
    },
    {
      id: "topDev", on: true, quiz: true,
      ask: "Which developer did I work with the most?",
      answer: "{topDev}. Thank you for everything."
    },
    {
      id: "devs", on: true,
      headline: "My top five developers",
      body: "By how many things we worked on together.",
      featuring: "Also {others}.",
      // How someone outside the top five is credited, after their name.
      credit: { savitha: "on Zoho Books" }
    },
    {
      id: "leaders", on: true,
      headline: "Top developer of each month",
      body: "The developer I worked with the most."
    },
    {
      id: "team", on: true,
      headline: "The Freyr team",
      body: "What we worked on together."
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
    topDev: "You are the developer I worked with the most this year."
  },

  // Questions made for each person. One is skipped when there isn't a clear or kind answer.
  quiz: [
    {
      id: "first", on: true,
      ask: "Which of these did we work on first?",
      answer: "That was in {firstMonth}."
    },
    {
      // Not for developers: the top five has just shown them the number.
      id: "count", on: true,
      ask: "How many things did we work on together, {name}?",
      answer: "{tasks}. Thank you for all of them."
    },
    {
      id: "month", on: true,
      ask: "Which month did we work together the most?",
      answer: "{busyMonth}. We started {monthTasks} things together that month."
    },
    {
      id: "partner", on: true,
      // For developers, and for people at Freyr.
      askDev: "Who from my team worked with us the most?",
      askFreyr: "Which developer worked with us the most?",
      answer: "{partner}."
    },
    {
      id: "theme", on: true,
      ask: "What did we work on the most together?",
      answer: "{theme}."
    },
    {
      // For people with fewer than ten shared tasks.
      id: "only", on: true,
      ask: "Which of these did we work on together?",
      answer: "That was in {month}."
    }
  ],
  verdict: { right: "That’s right.", wrong: "Not quite." },

  // Their own part, after the questions.
  personal: [
    {
      id: "year", on: true,
      headline: "Our year, month by month",
      body: "Each ball is something we started together."
    },
    {
      id: "busiest", on: true,
      headline: "{busyTasks} things in one week",
      body: "The week of {busyWeek} was our busiest."
    },
    {
      id: "genres", on: true,
      headline: "What we worked on the most",
      body: "The areas we worked on together."
    },
    {
      id: "circle", on: true,
      headline: "Who worked with us",
      body: "The people who worked on the same things."
    },
    {
      id: "ends", on: false,
      headline: "From the first to the latest",
      body: "And a lot in between.",
      first: "Where it began, in {month}",
      last: "The latest, in {month}"
    },
    {
      // For people with up to six shared tasks.
      id: "few", on: true,
      headline: "What we worked on",
      body: "The things we did together."
    },
    {
      id: "band", on: true,
      above: "My go-to person for",
      headline: "{role}"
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
      together: "Worked on", genre: "Top area", month: "Busiest month", mate: "Also with us", band: "My go-to for", since: "When"
    }
  ],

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
  partner         who shared the most of those tasks      theme            the area they shared most of
  monthTasks      how many that was
  busyWeek        week with most going on, "18 August"    busyTasks        how many that was
  month           the month of the first or latest one    role             what they were the go-to for

  About everyone
  topDev          developer with the most shared tasks    genre            the biggest area of work
  peakMonth / peakTasks  month with the most new tasks, and how many
  duo / duoTasks         the two people on the most tasks together, and how many
  others                 developers after the top five
*/
