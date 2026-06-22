// --------------------------------------------------
// ペインリサイズ＆縦バーのみ開閉マネージャー
// --------------------------------------------------
class LayoutResizer {
    constructor() {
        this.leftPane = document.getElementById('leftPane');
        this.resizerX = document.getElementById('paneResizerX');
        this.searchArea = document.getElementById('searchConditionArea');
        this.resizerY = document.getElementById('paneResizerY');
        
        this.leftPaneRestoreBar = document.getElementById('leftPaneRestoreBar');
        this.restoreBarArrow = document.getElementById('restoreBarArrow');
        this.btnToggleSearchArea = document.getElementById('btnToggleSearchArea');
        
        this.init();
    }

    init() {
        this.resizerX.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.resizerX.classList.add('resizing');
            document.body.style.cursor = 'col-resize';

            const onMouseMove = (moveEvent) => {
                let newWidth = moveEvent.pageX;
                if (newWidth < 150) newWidth = 150;
                if (newWidth > 500) newWidth = 500;
                this.leftPane.style.width = `${newWidth}px`;
            };

            const onMouseUp = () => {
                this.resizerX.classList.remove('resizing');
                document.body.style.cursor = '';
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });

        this.resizerY.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.resizerY.classList.add('resizing');
            document.body.style.cursor = 'row-resize';

            const startTop = this.searchArea.getBoundingClientRect().top;

            const onMouseMove = (moveEvent) => {
                let newHeight = moveEvent.pageY - startTop;
                if (newHeight < 75) newHeight = 75;
                this.searchArea.style.height = `${newHeight}px`;
            };

            const onMouseUp = () => {
                this.resizerY.classList.remove('resizing');
                document.body.style.cursor = '';
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });

        this.leftPaneRestoreBar.addEventListener('click', () => {
            const isHidden = this.leftPane.classList.contains('is-hidden');
            if (isHidden) {
                this.leftPane.classList.remove('is-hidden');
                this.resizerX.classList.remove('is-hidden');
                this.restoreBarArrow.textContent = '◀';
            } else {
                this.leftPane.classList.add('is-hidden');
                this.resizerX.classList.add('is-hidden');
                this.restoreBarArrow.textContent = '▶';
            }
        });

        this.btnToggleSearchArea.addEventListener('click', () => {
            const isHidden = this.searchArea.classList.contains('is-hidden');
            if (isHidden) {
                this.searchArea.classList.remove('is-hidden');
                this.resizerY.classList.remove('is-hidden');
                this.btnToggleSearchArea.classList.remove('is-collapsed');
                this.btnToggleSearchArea.textContent = '✖ 検索条件を隠す';
            } else {
                this.searchArea.classList.add('is-hidden');
                this.resizerY.classList.add('is-hidden');
                this.btnToggleSearchArea.classList.add('is-collapsed');
                this.btnToggleSearchArea.textContent = '▼ 検索条件を表示';
            }
        });
    }
}
