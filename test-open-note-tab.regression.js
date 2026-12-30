// Regression for #107: reuse existing leaf for the same file path
function findExistingLeaf(leaves, filePath) {
  for (const leaf of leaves) {
    const view = leaf.view;
    if (view && view.file && view.file.path === filePath) return leaf;
  }
  return null;
}

function openNoteTabView(workspace, tFile) {
  const existing = findExistingLeaf(workspace.leaves, tFile.path);
  if (existing) {
    workspace.revealed.push(existing.id);
    workspace.active = existing.id;
    return { created: false, leafId: existing.id };
  }
  const leaf = { id: 'new-' + workspace.leaves.length, view: { file: tFile } };
  workspace.leaves.push(leaf);
  workspace.revealed.push(leaf.id);
  workspace.active = leaf.id;
  return { created: true, leafId: leaf.id };
}

const file = { path: '日记/2026-12-31.md', basename: '2026-12-31' };
const workspace = {
  leaves: [{ id: 'L1', view: { file } }],
  revealed: [],
  active: null,
};

// OLD buggy matcher would fail when displayText differs from basename
const oldBug = (() => {
  const leaves = [{ getDisplayText: () => '2026-12-31 •', getViewState: () => ({ type: 'markdown' }), view: { file } }];
  let target = null;
  for (const leaf of leaves) {
    if (leaf.getViewState().type === 'markdown' && leaf.getDisplayText() === file.basename) {
      if (leaf.view.file.path === file.path) target = leaf;
    }
  }
  return target === null; // true => would incorrectly open a new tab
})();
console.log('OLD displayText mismatch would miss leaf?', oldBug);
if (!oldBug) { console.error('expected old bug scenario'); process.exit(1); }

const first = openNoteTabView(workspace, file);
const second = openNoteTabView(workspace, file);
console.log(first, second, 'leafCount', workspace.leaves.length);
if (first.created !== false) { console.error('FAIL first should reuse'); process.exit(1); }
if (second.created !== false) { console.error('FAIL second should reuse'); process.exit(1); }
if (workspace.leaves.length !== 1) { console.error('FAIL should not create duplicate'); process.exit(1); }

const other = openNoteTabView(workspace, { path: '日记/2026-12-30.md', basename: '2026-12-30' });
if (other.created !== true || workspace.leaves.length !== 2) { console.error('FAIL should create for other file'); process.exit(1); }
console.log('PASS openNoteTabView reuse regression');
