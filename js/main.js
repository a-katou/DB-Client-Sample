// --------------------------------------------------
// アプリケーション全体の初期化
// --------------------------------------------------
new LayoutResizer();
new AsyncTreeManager('asyncTreeContainer');

const filterBuilder = new QueryBuilder('filterRowsContainer');
const resultGrid = new DynamicServerGrid({
    tableId: 'myServerTable',
    wrapperId: 'scrollContainer',
    statusId: 'scrollStatus',
    titleId: 'resultGridTitle',
    queryBuilderInstance: filterBuilder,
    perPage: 25 // 1回あたりのロード件数
});

document.getElementById('btnExecuteQuery').addEventListener('click', () => {
    resultGrid.executeQuery();
});
