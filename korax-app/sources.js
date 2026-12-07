/* Kora X – connect YOUR sources here. Loaded before the app starts.
   demo:false => the app ships with NO sample data and shows only what your functions return.
   Every function is optional; the ones you leave out show a "service not connected" message where needed. */
window.KORAX_SOURCES = {
  demo: false,

  // -> array of news items:
  // { id:"123", e:<entity id, see ENTITIES in README>, h:<hours since published>, g:"breaking|transfer|injury|match|general",
  //   t:{...} or ["ar title","en title","fr title","es title"] or a plain string,
  //   b: same shape as t (article body) }
  // news: async () => (await fetch("https://YOUR_API/news")).json(),

  // -> array of matches: { lg:<league entity id>, a:<home entity id>, b:<away entity id>, st:<kick-off, epoch ms> }
  // matches: async () => (await fetch("https://YOUR_API/matches")).json(),

  // -> { n:"Name", email:"x@y.z", c:"#c6ff00", club:null }   (return null if cancelled)
  // signInGoogle: async () => { /* your Google sign-in */ },
  // signInEmail: async (email, password) => { /* your email sign-in */ },

  // Called after the user posts a comment / reports one. Run moderation on YOUR server too.
  // postComment: async (newsId, { text, sticker, parent }) => {},
  // reportComment: async (commentId, reason) => {},
};