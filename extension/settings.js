const readingDefaults = Object.freeze({
  enabled: true,
  githubStyle: true,
  extendTheme: false,
  hideLogo: true,
  quietCourseCovers: true,
  hideKanshan: true,
  hideSidebarExtras: false,
  hideHomeNav: false,
  hideHomeSidebar: false,
  hideHomeComposer: false,
  hideSearchNav: false,
  hideSearchSidebar: false,
  hideArticleNav: false,
  hideArticleSidebar: false,
  hideQuestionNav: false,
  hideQuestionSidebar: false,
  questionSidebar: null,
  centerQuestion: false,
  keepReadingPosition: true,
  inlineCatalog: true,
  catalogReturn: true,
  readingWidth: '1040',
  readingSize: '16',
  foldImages: false,
  limitImageWidth: true,
  quickCollapse: true,
  keepImagePosition: true,
  officeMode: false,
  officeBadges: true,
  officeSearch: true,
  officeCreator: true,
  officeComposer: true,
  officeHot: true,
  maskIcon: true
});

function getQuestionSidebar(settings) {
  const mode = settings.questionSidebar;
  if (['full', 'compact', 'hidden'].includes(mode)) return mode;
  return settings.hideQuestionSidebar ? 'hidden' : 'full';
}

function getReadingWidth(settings) {
  const width = String(settings.readingWidth);
  return ['800', '1040', '1280'].includes(width) ? width : readingDefaults.readingWidth;
}

function getReadingSize(settings) {
  const size = String(settings.readingSize);
  return ['native', '16', '18'].includes(size) ? size : readingDefaults.readingSize;
}
