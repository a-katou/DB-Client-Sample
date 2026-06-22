// --------------------------------------------------
// 動的フィルター条件マネージャー
// --------------------------------------------------
class QueryBuilder {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.operators = [
            { value: 'eq', label: 'と等しい (＝)' },
            { value: 'contains', label: 'を含む' },
            { value: 'starts', label: 'から始まる' },
            { value: 'ends', label: 'で終わる' },
            { value: 'gte', label: '以上 (≧)' },
            { value: 'gt', label: 'より大きい (＞)' },
            { value: 'lte', label: '以下 (≦)' },
            { value: 'lt', label: 'より小さい (＜)' }
        ];
        this.init();
    }

    init() {
        this.addRow();
        this.bindClipboardEvents();
    }

    createRowElement() {
        const row = document.createElement('div');
        row.className = 'filter-row';

        const colInput = document.createElement('input');
        colInput.type = 'search';
        colInput.className = 'input-column';
        colInput.setAttribute('list', 'columnSuggestions');
        colInput.placeholder = 'カラム名を入力/選択...';

        const valInput = document.createElement('input');
        valInput.type = 'text';
        valInput.className = 'input-value';
        valInput.placeholder = '検索値...';

        const opSelect = document.createElement('select');
        opSelect.className = 'select-operator';
        this.operators.forEach(o => {
            const opt = new Option(o.label, o.value);
            opSelect.add(opt);
        });

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn-icon btn-add';
        addBtn.textContent = '＋';
        addBtn.addEventListener('click', () => this.addRow(row));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-icon btn-delete';
        delBtn.textContent = ' ー ';
        delBtn.addEventListener('click', () => this.removeRow(row));

        row.appendChild(colInput);
        row.appendChild(valInput);
        row.appendChild(opSelect);
        row.appendChild(addBtn);
        row.appendChild(delBtn);

        return row;
    }

    addRow(afterRow = null) {
        const newRow = this.createRowElement();
        if (afterRow && afterRow.nextSibling) {
            this.container.insertBefore(newRow, afterRow.nextSibling);
        } else {
            this.container.appendChild(newRow);
        }
        newRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return newRow;
    }

    removeRow(row) {
        if (this.container.children.length > 1) {
            this.container.removeChild(row);
        }
    }

    getConditionsJSON() {
        const rows = this.container.querySelectorAll('.filter-row');
        const conditions = [];
        rows.forEach(row => {
            const column = row.querySelector('.input-column').value.trim();
            const operator = row.querySelector('.select-operator').value;
            const value = row.querySelector('.input-value').value.trim();
            if (column !== '') {
                conditions.push({ column, operator, value });
            }
        });
        return conditions;
    }

    getAllRowData() {
        const rows = this.container.querySelectorAll('.filter-row');
        const data = [];
        rows.forEach(row => {
            const column = row.querySelector('.input-column').value;
            const operator = row.querySelector('.select-operator').value;
            const value = row.querySelector('.input-value').value;
            data.push({ column, operator, value });
        });
        return data;
    }

    setAllRowData(data) {
        if (!Array.isArray(data) || data.length === 0) return;
        this.container.innerHTML = '';
        data.forEach(item => {
            const row = this.addRow();
            if (item.column !== undefined) row.querySelector('.input-column').value = item.column;
            if (item.operator !== undefined) row.querySelector('.select-operator').value = item.operator;
            if (item.value !== undefined) row.querySelector('.input-value').value = item.value;
        });
    }

    bindClipboardEvents() {
        const copyBtn = document.getElementById('btnCopyToClipboard');
        const pasteBtn = document.getElementById('btnPasteFromClipboard');

        copyBtn.addEventListener('click', async () => {
            const data = this.getAllRowData();
            try {
                await navigator.clipboard.writeText(JSON.stringify(data));
                alert('現在の検索条件をクリップボードにコピーしました。');
            } catch (err) {
                alert('コピーに失敗しました。');
            }
        });

        pasteBtn.addEventListener('click', async () => {
            try {
                const text = await navigator.clipboard.readText();
                if (!text.trim()) return;
                const data = JSON.parse(text);
                if (Array.isArray(data)) this.setAllRowData(data);
            } catch (err) {
                alert('貼り付けに失敗しました。');
            }
        });
    }
}
