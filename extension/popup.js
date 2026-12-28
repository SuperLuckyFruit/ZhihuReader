const byId = id => document.getElementById(id);
const master = byId('enabled');
const error = byId('error');
const detail = byId('detail');
const sidebar = byId('questionSidebar');
const centered = byId('centerQuestion');
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const controls = Array.from(document.querySelectorAll('input, select'));

byId('version').textContent = 'v' + chrome.runtime.getManifest().version;

function selectTab(next) {
  for (const tab of tabs) {
    const selected = tab === next;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    byId(tab.getAttribute('aria-controls')).hidden = !selected;
  }
  next.focus();
}

for (const tab of tabs) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const index = tabs.indexOf(tab);
    const target = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectTab(tabs[target]);
  });
}

byId('edit-sidebar').addEventListener('click', () => {
  selectTab(byId('clean-tab'));
  sidebar.focus();
});

function updateControls() {
  detail.disabled = !master.checked;
  byId('status').textContent = master.checked ? '已启用' : '已暂停';
  byId('extendTheme').disabled = !byId('githubStyle').checked;
  byId('quietCourseCovers').disabled = !byId('hideLogo').checked;
  byId('catalogReturn').disabled = !byId('inlineCatalog').checked;
  byId('quickCollapse').disabled = !byId('foldImages').checked;
  const office = master.checked && byId('officeMode').checked;
  byId('office-tab').toggleAttribute('data-active', office);
  byId('office-tab').setAttribute('aria-label', office ? '极简办公，已开启' : '极简办公');
  centered.disabled = sidebar.value === 'full';
  byId('readingWidth').disabled = !centered.checked || centered.disabled;
  byId('width-hint').querySelector('span').textContent = {
    full: '隐藏右栏后可调整正文宽度。',
    compact: '没有相关问题时，右栏自动收起。',
    hidden: centered.checked ? '窗口较窄时，正文会自动缩窄。' : '启用居中后可调整正文宽度。'
  }[sidebar.value];
}

async function load() {
  const saved = await chrome.storage.local.get(readingDefaults);
  for (const control of controls) {
    if (control.hasAttribute('data-hide')) control.value = saved[control.id] ? 'hide' : 'show';
    else if (control === sidebar) control.value = getQuestionSidebar(saved);
    else if (control.id === 'readingWidth') control.value = getReadingWidth(saved);
    else if (control.id === 'readingSize') control.value = getReadingSize(saved);
    else control.checked = saved[control.id];
  }
  master.disabled = false;
  updateControls();
}

function showError() {
  error.textContent = '设置读写失败，请重新打开素读后重试。';
  error.hidden = false;
}

for (const control of controls) {
  control.addEventListener('change', async () => {
    updateControls();
    const value = control.hasAttribute('data-hide') ? control.value === 'hide' :
      control instanceof HTMLSelectElement ? control.value : control.checked;
    try {
      await chrome.storage.local.set({ [control.id]: value });
      error.hidden = true;
    } catch {
      showError();
      await load().catch(showError);
    }
  });
}
load().catch(showError);
