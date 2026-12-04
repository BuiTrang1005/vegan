(() => {
  const normalizeText = (value) => String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  const MIN_PANEL_WIDTH = 560;
  let instanceCount = 0;
  let openInstance = null;

  class LedgerAutocomplete {
    constructor(input, { columns, source, displayKey = 'name', emptyText = 'Không tìm thấy kết quả phù hợp', cache = true, maxResults = 80, onSelect, onClear }) {
      this.input = input;
      this.columns = columns;
      this.source = source;
      this.displayKey = displayKey;
      this.emptyText = emptyText;
      this.cache = cache;
      this.maxResults = maxResults;
      this.onSelect = onSelect;
      this.onClear = onClear;
      this.items = null;
      this.itemsPromise = null;
      this.filtered = [];
      this.total = 0;
      this.query = '';
      this.selected = null;
      this.activeIndex = -1;
      this.isOpen = false;
      this.id = `ledger-ac-${++instanceCount}`;
      this.panel = null;
      this.reposition = () => {
        if (this.isOpen) this.place();
      };
      this.bind();
    }

    createPanel() {
      const panel = document.createElement('div');
      panel.className = 'ac-panel';
      panel.id = `${this.id}-panel`;
      panel.hidden = true;
      panel.style.setProperty('--ac-cols', this.columns.map((column) => column.width ?? 'minmax(0, 1fr)').join(' '));
      panel.addEventListener('mousedown', (event) => event.preventDefault());
      panel.addEventListener('click', (event) => {
        const option = event.target.closest('[data-index]');
        if (option) this.choose(this.filtered[Number(option.dataset.index)]);
      });
      document.body.append(panel);
      return panel;
    }

    bind() {
      const { input } = this;
      input.setAttribute('role', 'combobox');
      input.setAttribute('aria-autocomplete', 'list');
      input.setAttribute('aria-expanded', 'false');
      input.setAttribute('autocomplete', 'off');
      input.addEventListener('focus', () => {
        input.select();
        this.query = this.selected ? '' : input.value.trim();
        this.open();
      });
      input.addEventListener('input', () => this.handleInput());
      input.addEventListener('keydown', (event) => this.handleKeydown(event));
      input.addEventListener('blur', () => this.handleBlur());
    }

    async open() {
      if (openInstance && openInstance !== this) openInstance.close();
      openInstance = this;
      this.panel ??= this.createPanel();
      window.addEventListener('scroll', this.reposition, true);
      window.addEventListener('resize', this.reposition);
      this.isOpen = true;
      this.panel.hidden = false;
      this.input.setAttribute('aria-controls', this.panel.id);
      this.input.setAttribute('aria-expanded', 'true');
      if (!this.items || !this.cache) {
        this.renderMessage('Đang tải dữ liệu...');
        this.place();
        await this.loadItems();
        if (!this.isOpen) return;
      }
      this.refresh();
    }

    close() {
      if (!this.isOpen) return;
      this.isOpen = false;
      this.activeIndex = -1;
      this.panel.hidden = true;
      window.removeEventListener('scroll', this.reposition, true);
      window.removeEventListener('resize', this.reposition);
      this.input.setAttribute('aria-expanded', 'false');
      this.input.removeAttribute('aria-activedescendant');
      if (openInstance === this) openInstance = null;
    }

    loadItems() {
      if (this.cache && this.itemsPromise) return this.itemsPromise;
      this.itemsPromise = Promise.resolve(typeof this.source === 'function' ? this.source() : this.source)
        .then((items) => {
          this.items = items ?? [];
          return this.items;
        })
        .catch(() => {
          this.items = [];
          this.renderMessage('Không tải được dữ liệu. Thử lại sau.');
        });
      return this.itemsPromise;
    }

    handleInput() {
      this.query = this.input.value.trim();
      if (!this.query && this.selected) {
        this.selected = null;
        this.onClear?.(this);
      }
      this.open();
    }

    handleKeydown(event) {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (!this.isOpen) {
          this.open();
          return;
        }
        this.move(event.key === 'ArrowDown' ? 1 : -1);
        return;
      }
      if (event.key === 'Enter') {
        const item = this.filtered[this.activeIndex];
        if (this.isOpen && item) {
          event.preventDefault();
          this.choose(item);
        }
        return;
      }
      if (event.key === 'Tab') {
        const item = this.filtered[this.activeIndex];
        if (this.isOpen && item) this.choose(item);
        return;
      }
      if (event.key === 'Escape' && this.isOpen) {
        event.preventDefault();
        this.close();
        this.restoreLabel();
      }
    }

    handleBlur() {
      this.close();
      this.restoreLabel();
    }

    refresh() {
      const tokens = normalizeText(this.query).split(/\s+/).filter(Boolean);
      const matches = (this.items ?? []).filter((item) => {
        const haystack = normalizeText(Object.values(item).join(' '));
        return tokens.every((token) => haystack.includes(token));
      });
      this.total = matches.length;
      this.filtered = matches.slice(0, this.maxResults);
      this.activeIndex = tokens.length && this.filtered.length ? 0 : -1;
      this.render();
      this.place();
    }

    move(step) {
      const count = this.filtered.length;
      if (!count) return;
      if (this.activeIndex < 0) this.activeIndex = step > 0 ? 0 : count - 1;
      else this.activeIndex = (this.activeIndex + step + count) % count;
      this.render();
      this.input.setAttribute('aria-activedescendant', `${this.id}-option-${this.activeIndex}`);
      this.panel.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    }

    choose(item) {
      if (!item) return;
      this.selected = item;
      this.input.value = this.labelOf(item);
      this.close();
      this.onSelect?.(item, this);
    }

    setValue(item) {
      this.selected = item ?? null;
      this.input.value = this.labelOf(this.selected);
    }

    getValue() {
      return this.selected;
    }

    labelOf(item) {
      if (!item) return '';
      return typeof this.displayKey === 'function' ? this.displayKey(item) : item[this.displayKey] ?? '';
    }

    restoreLabel() {
      const label = this.labelOf(this.selected);
      if (this.input.value !== label) this.input.value = label;
    }

    render() {
      const head = `<div class="ac-head" aria-hidden="true">${this.columns.map((column) => `<span>${escapeHtml(column.label)}</span>`).join('')}</div>`;
      const body = this.filtered.length
        ? `<div class="ac-options" role="listbox" id="${this.id}-listbox">${this.filtered.map((item, index) => this.renderOption(item, index)).join('')}</div>`
        : `<p class="ac-empty">${escapeHtml(this.emptyText)}</p>`;
      const count = this.total > this.filtered.length ? `${this.filtered.length} / ${this.total} kết quả` : `${this.total} kết quả`;
      const footer = `<p class="ac-foot">${count} · ↑ ↓ chọn · Enter xác nhận · Esc đóng</p>`;
      this.panel.innerHTML = head + body + footer;
    }

    renderMessage(text) {
      this.panel.innerHTML = `<p class="ac-empty">${escapeHtml(text)}</p>`;
    }

    renderOption(item, index) {
      const isActive = index === this.activeIndex;
      const cells = this.columns.map((column, position) => {
        const raw = item[column.key];
        const text = column.format ? column.format(raw, item) : raw;
        return `<span class="ac-cell${position === 0 ? ' ac-cell--primary' : ''}">${escapeHtml(text)}</span>`;
      }).join('');
      return `<div class="ac-option${isActive ? ' is-active' : ''}" role="option" id="${this.id}-option-${index}" data-index="${index}" aria-selected="${isActive}">${cells}</div>`;
    }

    place() {
      const rect = this.input.getBoundingClientRect();
      const width = Math.min(Math.max(rect.width, MIN_PANEL_WIDTH), window.innerWidth - 16);
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      this.panel.style.width = `${width}px`;
      this.panel.style.left = `${left}px`;
      const panelHeight = this.panel.offsetHeight;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openAbove = spaceBelow < panelHeight + 8 && rect.top > spaceBelow;
      this.panel.style.top = openAbove ? `${Math.max(8, rect.top - panelHeight - 4)}px` : `${rect.bottom + 4}px`;
    }

    destroy() {
      this.close();
      this.panel?.remove();
    }
  }

  window.LedgerAutocomplete = LedgerAutocomplete;
})();
