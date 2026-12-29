/* The seven sections of the site. Names and descriptions come from i18n (s_<id>, d_<id>).
   status: 'ready' = built and routable; 'soon' = planned, shown as "coming soon" with no placeholder page.
   To launch a section later: build its view (<section data-view="<id>">) and switch its status to 'ready'. */
window.SECTIONS = [
  { id: 'home',    icon: 'home',   status: 'ready' },
  { id: 'story',   icon: 'story',  status: 'ready' },
  { id: 'map',     icon: 'map',    status: 'ready' },
  { id: 'tickets', icon: 'ticket', status: 'ready' },
  { id: 'tour',    icon: 'compass', status: 'ready' },
  { id: 'quiz',    icon: 'trophy', status: 'ready' },
  { id: 'thanks',  icon: 'heart',  status: 'ready' },
  { id: 'sources', icon: 'book',   status: 'ready' }
];
