(function () {
  const DATA = window.IUH_DATA;

  const MENU_TITLES = {
    'bo-phan': 'Cơ cấu tổ chức',
    'phap-nhan': 'Thông tin cơ sở đào tạo',
    'dia-diem': 'Danh mục cơ sở',
    'loai-bo-phan': 'Loại đơn vị',
    'audit': 'Đối chiếu dữ liệu IUH (108 dòng)',
  };

  const state = {
    allowMultipleCap1: true,
    activeMenu: 'bo-phan',
    viewMode: 'tree',
    selectedBoPhanId: 'iuh',
    expanded: new Set(['iuh', 'cntt', 'kck', 'kkho', 'phqn', 'kcn-phqn', 'csth']),
    search: '',
    capFilter: '',
    loaiBoPhan: structuredClone(DATA.loaiBoPhan),
    diaDiem: structuredClone(DATA.diaDiem),
    boPhan: structuredClone(DATA.boPhan),
  };

  const getLoai = id => state.loaiBoPhan.find(l => l.id === id);
  const getDiaDiem = id => state.diaDiem.find(d => d.id === id);
  const getBoPhan = id => state.boPhan.find(b => b.id === id);
  const getCap = bp => getLoai(bp.idLoai)?.cap ?? 2;
  const getPhapNhan = bp => getLoai(bp.idLoai)?.loaiPhapNhan || '';

  function getAncestors(id) {
    const out = [];
    let cur = getBoPhan(id);
    while (cur && cur.parentId) {
      cur = getBoPhan(cur.parentId);
      if (cur) out.unshift(cur);
    }
    return out;
  }

  function getDepth(id) {
    return getAncestors(id).length + 1;
  }

  function getDieuHanh(id) {
    let cur = getBoPhan(id);
    while (cur) {
      if (getCap(cur) === 1) return cur;
      cur = cur.parentId ? getBoPhan(cur.parentId) : null;
    }
    return null;
  }

  function getResolvedDiaDiem(bp) {
    let cur = bp;
    while (cur) {
      if (cur.idDiaDiem) return getDiaDiem(cur.idDiaDiem);
      cur = cur.parentId ? getBoPhan(cur.parentId) : null;
    }
    return null;
  }

  function getBanLanhDaoOf(cap1Id) {
    return state.boPhan.find(b => b.parentId === cap1Id && b.isLanhDao) || null;
  }

  function phapNhanLabel(code) {
    return DATA.LOAI_PHAP_NHAN_OPTIONS.find(o => o.value === code)?.label || '';
  }

  function loaiDiaDiemLabel(code) {
    return DATA.LOAI_DIA_DIEM_OPTIONS.find(o => o.value === code)?.label || code;
  }

  function capIcon(cap, size = 15) {
    if (cap === 1) {
      return `<svg width="${size}" height="${size}" class="shrink-0 text-[#1F3A68]" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>`;
    }
    if (cap === 2) {
      return `<svg width="${size}" height="${size}" class="shrink-0 text-[#9A6A1F]" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`;
    }
    return `<svg width="${size}" height="${size}" class="shrink-0 text-[#4F6F5A]" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
  }

  function capBadgeClass(cap) {
    if (cap === 1) return 'border-[#D6DEEA] bg-[#F3F6FA] text-[#1F3A68]';
    if (cap === 2) return 'border-[#EADFCC] bg-[#FAF6EF] text-[#7E5617]';
    return 'border-[#D9E3DC] bg-[#F4F7F5] text-[#4F6F5A]';
  }

  function toast(msg, isError = false) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = isError
      ? 'fixed top-4 right-4 z-50 rounded-[8px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] font-medium text-[#b91c1c] shadow-md'
      : 'fixed top-4 right-4 z-50 rounded-[8px] border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-2.5 text-[13px] font-medium text-[#15803d] shadow-md';
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function copyText(text) {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => toast(`Đã sao chép mã ${text}`)).catch(() => {});
  }

  function getActiveBoPhanList() {
    if (state.allowMultipleCap1) return state.boPhan;
    const hiddenCap1Ids = new Set(state.boPhan.filter(b => b.parentId !== null && getCap(b) === 1).map(b => b.id));
    return state.boPhan.filter(b => !hiddenCap1Ids.has(b.id) && !getAncestors(b.id).some(a => hiddenCap1Ids.has(a.id)));
  }

  function getFilteredSet(activeList) {
    const q = state.search.trim().toLowerCase();
    const cap = state.capFilter;
    if (!q && !cap) return null;
    const matched = new Set();
    activeList.forEach(bp => {
      const loai = getLoai(bp.idLoai);
      const okQ = !q || bp.ten.toLowerCase().includes(q) || bp.ma.toLowerCase().includes(q) || (loai?.ten || '').toLowerCase().includes(q);
      const okCap = !cap || String(getCap(bp)) === cap;
      if (okQ && okCap) {
        matched.add(bp.id);
        getAncestors(bp.id).forEach(a => matched.add(a.id));
      }
    });
    return matched;
  }

  const WAVE_BG = `
    <div class="absolute inset-0 bg-gradient-to-br from-[#eff6ff] via-white to-[#dbeafe]"></div>
    <svg class="absolute right-0 top-0 h-full w-[420px] max-w-full text-[#0075e1] opacity-90 pointer-events-none" viewBox="0 0 420 150" preserveAspectRatio="none" aria-hidden="true">
      <path d="M120 0 C220 20 270 120 420 45 L420 0 Z" fill="currentColor" opacity="0.20" />
      <path d="M80 0 C180 45 260 120 420 70 L420 0 Z" fill="currentColor" opacity="0.14" />
      <path d="M160 0 C260 30 320 90 420 55 L420 0 Z" fill="currentColor" opacity="0.10" />
    </svg>
  `;

  // ===== MÀN 1: CƠ CẤU TỔ CHỨC =====
  function renderBoPhanScreen() {
    const activeList = getActiveBoPhanList();
    if (!activeList.some(b => b.id === state.selectedBoPhanId)) state.selectedBoPhanId = 'iuh';

    const content = document.getElementById('mainContent');
    content.innerHTML = `
      <div class="flex flex-col h-full min-h-0 rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
        <!-- asc-filter-toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#e5e7eb] bg-white px-3.5 py-2.5 shrink-0">
          <div class="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            <div class="relative w-full sm:w-[240px]">
              <input id="bpSearch" type="text" value="${state.search.replace(/"/g, '&quot;')}" placeholder="Tìm kiếm mã, tên đơn vị..."
                class="h-8 w-full rounded-[6px] border border-[#d1d5db] pl-3 pr-8 text-[13px] text-[#111827] placeholder:text-[#94a3b8] focus:border-[#0075e1] focus:outline-none" />
              <svg class="w-4 h-4 text-[#94a3b8] absolute right-2.5 top-2 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </div>
            <div class="inline-flex items-center h-8 rounded-[6px] border border-[#d1d5db] bg-white overflow-hidden">
              <span class="px-2.5 text-[12px] text-[#6b7280] bg-[#f8fafc] border-r border-[#e5e7eb] h-full flex items-center">Cấp đơn vị</span>
              <select id="bpCapFilter" class="h-full px-2.5 text-[13px] text-[#111827] bg-white focus:outline-none">
                <option value="">Tất cả</option>
                ${state.allowMultipleCap1 ? `<option value="1" ${state.capFilter === '1' ? 'selected' : ''}>Cấp 1 – Điều hành</option>` : ''}
                <option value="2" ${state.capFilter === '2' ? 'selected' : ''}>Cấp 2 – Nghiệp vụ</option>
                <option value="3" ${state.capFilter === '3' ? 'selected' : ''}>Cấp 3 – Cơ bản</option>
              </select>
            </div>
            <button id="btnExpandAll" class="h-8 rounded-[6px] border border-[#d1d5db] bg-white px-2.5 text-[12px] font-medium text-[#374151] hover:bg-[#f9fafb]">
              Mở rộng tất cả
            </button>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <div class="inline-flex items-center gap-0.5 rounded-[8px] border border-[#dbeafe] bg-white p-[3px]">
              ${[
                { id: 'tree', label: 'Xem cây', icon: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>' },
                { id: 'block', label: 'Sơ đồ khối', icon: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="17" width="6" height="4" rx="1"/><rect x="15" y="17" width="6" height="4" rx="1"/><path d="M12 7v5M6 17v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/></svg>' },
                { id: 'table', label: 'Xem lưới', icon: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>' },
              ].map(v => {
                const active = state.viewMode === v.id;
                return `<button data-view="${v.id}" title="${v.label}" class="inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors ${active ? 'bg-[#0075e1] text-white' : 'text-[#4b5563] hover:bg-[#f3f4f6]'}">${v.icon}<span class="hidden sm:inline">${v.label}</span></button>`;
              }).join('')}
            </div>

            <button id="btnAddBoPhan" class="h-8 inline-flex items-center gap-1.5 rounded-[6px] bg-[#0075e1] px-3 text-[13px] font-medium text-white hover:bg-[#005bb5]">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span>Thêm mới</span>
            </button>
          </div>
        </div>

        <div id="bpViewHost" class="flex-1 min-h-0 overflow-hidden"></div>
      </div>
    `;

    document.getElementById('bpSearch').addEventListener('input', e => {
      state.search = e.target.value;
      renderBoPhanBody(activeList, getFilteredSet(activeList));
    });
    document.getElementById('bpCapFilter').addEventListener('change', e => {
      state.capFilter = e.target.value;
      renderBoPhanBody(activeList, getFilteredSet(activeList));
    });
    document.getElementById('btnExpandAll').addEventListener('click', () => {
      activeList.forEach(b => state.expanded.add(b.id));
      renderBoPhanBody(activeList, getFilteredSet(activeList));
    });
    content.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.viewMode = btn.getAttribute('data-view');
        renderBoPhanScreen();
      });
    });
    document.getElementById('btnAddBoPhan').addEventListener('click', () => openAddBoPhanModal());

    renderBoPhanBody(activeList, getFilteredSet(activeList));
  }

  function renderBoPhanBody(activeList, filterSet) {
    const host = document.getElementById('bpViewHost');
    if (state.viewMode === 'tree') {
      host.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-12 h-full min-h-0">
          <div class="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#e5e7eb] flex flex-col min-h-0 bg-white">
            <div class="flex items-center justify-between px-3.5 py-2 border-b border-[#f1f5f9] bg-[#f8fafc] text-[12px] text-[#6b7280] shrink-0">
              <span class="font-medium text-[#374151]">Danh sách đơn vị</span>
              <span id="treeCounter" class="font-mono text-[12px]"></span>
            </div>
            <div id="treeList" class="flex-1 overflow-y-auto scrollbar p-2 space-y-0.5"></div>
          </div>
          <div id="detailHost" class="lg:col-span-7 flex flex-col min-h-0 overflow-hidden bg-[#f8fafc]"></div>
        </div>
      `;
      renderTreeList(activeList, filterSet);
      renderBoPhanDetail();
    } else if (state.viewMode === 'block') {
      host.innerHTML = `<div id="blockHost" class="h-full overflow-auto scrollbar p-5 bg-[#f8fafc]"></div>`;
      renderBlockView(activeList);
    } else {
      host.innerHTML = `<div id="tableHost" class="h-full overflow-auto scrollbar bg-white"></div>`;
      renderTableView(activeList, filterSet);
    }
  }

  function renderTreeList(activeList, filterSet) {
    let count = 0;

    function branch(parentId, level) {
      const kids = activeList.filter(b => b.parentId === parentId && (!filterSet || filterSet.has(b.id)));
      return kids.map(bp => {
        count++;
        const sub = activeList.filter(b => b.parentId === bp.id && (!filterSet || filterSet.has(b.id)));
        const hasSub = sub.length > 0;
        const isOpen = filterSet ? true : state.expanded.has(bp.id);
        const cap = getCap(bp);
        const sel = bp.id === state.selectedBoPhanId;
        return `
          <div>
            <div data-bp="${bp.id}" class="flex items-center gap-1.5 rounded-[6px] px-2 py-1.5 cursor-pointer text-[13px] transition-colors ${sel ? 'bg-[#eff6ff] text-[#0075e1] font-semibold' : 'hover:bg-[#f3f4f6] text-[#212121]'}"
                 style="padding-left:${level * 18 + 8}px">
              <button data-toggle="${bp.id}" class="w-4 h-4 flex items-center justify-center rounded text-[#94a3b8] hover:text-[#374151] ${hasSub ? '' : 'invisible'}">
                <svg class="w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-90' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
              ${capIcon(cap, 15)}
              <span class="truncate flex-1">${bp.ten}</span>
              ${bp.isLanhDao ? '<span class="shrink-0 rounded-full border border-[#fde68a] bg-[#fffbeb] px-1.5 py-0.5 text-[11px] font-medium text-[#b45309]">Ban LĐ</span>' : ''}
              <span class="shrink-0 text-[11px] font-mono text-[#6b7280] w-8 text-right">${bp.soNhanSu}</span>
            </div>
            ${hasSub && isOpen ? branch(bp.id, level + 1) : ''}
          </div>
        `;
      }).join('');
    }

    const container = document.getElementById('treeList');
    container.innerHTML = branch(null, 0) || '<div class="p-6 text-center text-[13px] text-[#6b7280]">Không tìm thấy đơn vị phù hợp.</div>';
    document.getElementById('treeCounter').textContent = `${count} đơn vị`;

    container.querySelectorAll('[data-toggle]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const id = btn.getAttribute('data-toggle');
        if (state.expanded.has(id)) state.expanded.delete(id); else state.expanded.add(id);
        renderTreeList(activeList, filterSet);
      });
    });
    container.querySelectorAll('[data-bp]').forEach(el => {
      el.addEventListener('click', () => {
        state.selectedBoPhanId = el.getAttribute('data-bp');
        renderTreeList(activeList, filterSet);
        renderBoPhanDetail();
      });
    });
  }

  function renderBoPhanDetail() {
    const bp = getBoPhan(state.selectedBoPhanId);
    if (!bp) return;
    const cap = getCap(bp);
    const loai = getLoai(bp.idLoai);
    const phapNhan = getPhapNhan(bp);
    const ancestors = getAncestors(bp.id);
    const dieuHanh = getDieuHanh(bp.id);
    const resolvedDD = getResolvedDiaDiem(bp);
    const banLD = cap === 1 ? getBanLanhDaoOf(bp.id) : null;
    const ownedDiaDiem = cap === 1 ? state.diaDiem.filter(d => d.idBoPhan === bp.id) : [];

    const host = document.getElementById('detailHost');
    host.innerHTML = `
      <!-- asc-bo-phan-overview -->
      <div class="relative overflow-hidden border-b border-[#eaeaea] shrink-0">
        ${WAVE_BG}
        <div class="relative flex flex-col px-4 py-3">
          ${ancestors.length ? `
            <nav class="flex flex-wrap items-center gap-1 pb-2 text-[12px] text-[#4b5563]">
              ${ancestors.map((a, idx) => `
                <button data-jump="${a.id}" class="inline-flex max-w-[220px] items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-2 py-0.5 shadow-xs hover:bg-white">
                  ${capIcon(getCap(a), 12)}
                  <span class="truncate font-medium">${a.ten}</span>
                </button>
                ${idx < ancestors.length - 1 ? '<svg class="w-3 h-3 text-[#9ca3af]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>' : ''}
              `).join('')}
            </nav>
          ` : ''}

          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-[16px] font-semibold uppercase leading-tight text-[#111827]">${bp.ten}</h2>
            <span class="inline-flex h-[24px] items-center gap-1 rounded-[6px] border border-[#dbeafe] bg-[#eff6ff] pl-2 pr-1 text-[13px] font-semibold text-[#0075e1]">
              ${bp.ma}
              <button data-copy="${bp.ma}" title="Sao chép mã" class="h-5 w-5 rounded flex items-center justify-center hover:bg-[#dbeafe]">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>
            </span>
            <span class="rounded-full border px-2 py-0.5 text-[11px] font-semibold ${capBadgeClass(cap)}">${DATA.CAP_LABEL[cap]}</span>
            ${phapNhan ? `<span class="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 text-[11px] font-semibold text-[#1d4ed8]">${phapNhanLabel(phapNhan)}</span>` : ''}
            ${bp.isLanhDao ? `<span class="rounded-full border border-[#fde68a] bg-[#fffbeb] px-2 py-0.5 text-[11px] font-semibold text-[#b45309]">Ban lãnh đạo</span>` : ''}
          </div>

          <div class="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-[12px] text-[#6b7280]">
            ${bp.tenTiengAnh ? `<span>${bp.tenTiengAnh}</span><span class="text-[#d1d5db]">-</span>` : ''}
            <span>Viết tắt: <b class="font-semibold text-[#374151]">${bp.vietTat || '-'}</b></span>
            <span class="text-[#d1d5db]">-</span>
            <span>Loại đơn vị: <b class="font-semibold text-[#374151]">${loai?.ten || '-'}</b></span>
            <span class="text-[#d1d5db]">-</span>
            <span>Vị trí cây: <b class="font-semibold text-[#374151]">Tầng ${getDepth(bp.id)}</b></span>
          </div>

          <!-- Hàng thông tin chính chia cột -->
          <div class="mt-2.5 flex flex-wrap items-start gap-y-2 divide-x divide-[#e5e7eb]">
            <div class="flex items-start gap-2 pr-3.5">
              <div class="mt-0.5 h-6 w-6 rounded-[6px] bg-[#eff6ff] text-[#0075e1] flex items-center justify-center shrink-0">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              </div>
              <div>
                <div class="text-[11px] text-[#6b7280]">Số lượng nhân sự</div>
                <div class="text-[13px] font-semibold text-[#111827] font-mono">${bp.soNhanSu}</div>
              </div>
            </div>

            <div class="flex items-start gap-2 px-3.5">
              <div class="mt-0.5 h-6 w-6 rounded-[6px] bg-[#eff6ff] text-[#0075e1] flex items-center justify-center shrink-0">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <div>
                <div class="text-[11px] text-[#6b7280]">Cơ sở đặt tại</div>
                <div class="text-[13px] font-semibold text-[#111827]">${resolvedDD ? resolvedDD.ten : '-'}${!bp.idDiaDiem && resolvedDD ? ' <span class="text-[11px] font-normal text-[#6b7280]">(kế thừa)</span>' : ''}</div>
              </div>
            </div>

            <div class="flex items-start gap-2 pl-3.5">
              <div class="mt-0.5 h-6 w-6 rounded-[6px] bg-[#eff6ff] text-[#0075e1] flex items-center justify-center shrink-0">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 21h18M5 21V7l7-4 7 4v14"/></svg>
              </div>
              <div>
                <div class="text-[11px] text-[#6b7280]">Đơn vị điều hành</div>
                <div class="text-[13px] font-semibold text-[#111827]">${dieuHanh ? dieuHanh.ten : '-'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Chi tiết các asc-ho-so-section -->
      <div class="flex-1 overflow-y-auto scrollbar p-3 space-y-3">
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-3">
          <section class="rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
            <div class="px-4 py-2.5 border-b border-[#f1f5f9] text-[13px] font-semibold text-[#111827]">Quyết định thành lập</div>
            <div class="p-4 grid grid-cols-2 gap-3 text-[13px]">
              <div><div class="text-[12px] text-[#6b7280]">Số quyết định</div><div class="font-medium text-[#111827]">${bp.soQD || '-'}</div></div>
              <div><div class="text-[12px] text-[#6b7280]">Ngày ký quyết định</div><div class="font-medium text-[#111827]">${bp.ngayQD || '-'}</div></div>
              <div><div class="text-[12px] text-[#6b7280]">Tham gia đào tạo</div><div class="font-medium text-[#111827]">${bp.isDaoTao ? 'Có' : 'Không'}</div></div>
              <div><div class="text-[12px] text-[#6b7280]">Tư cách pháp nhân</div><div class="font-medium text-[#111827]">${phapNhan ? phapNhanLabel(phapNhan) : (cap === 1 ? 'Không có pháp nhân riêng' : 'Theo pháp nhân IUH')}</div></div>
            </div>
          </section>

          <section class="rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
            <div class="px-4 py-2.5 border-b border-[#f1f5f9] text-[13px] font-semibold text-[#111827]">Liên hệ</div>
            <div class="p-4 grid grid-cols-2 gap-3 text-[13px]">
              <div><div class="text-[12px] text-[#6b7280]">Số điện thoại</div><div class="font-medium text-[#111827]">${bp.dienThoai || '-'}</div></div>
              <div><div class="text-[12px] text-[#6b7280]">Email</div><div class="font-medium text-[#111827] truncate">${bp.email || '-'}</div></div>
              <div class="col-span-2"><div class="text-[12px] text-[#6b7280]">Website</div><div class="font-medium text-[#0075e1]">${bp.website || '-'}</div></div>
            </div>
          </section>
        </div>

        <!-- Lãnh đạo đơn vị -->
        <section class="rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
          <div class="px-4 py-2.5 border-b border-[#f1f5f9] text-[13px] font-semibold text-[#111827]">Lãnh đạo đơn vị</div>
          <div class="p-4">
            ${banLD ? `
              <div class="rounded-[6px] border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-[12px] text-[#92400e]">
                Lãnh đạo của đơn vị này được quản lý tại
                <button data-jump="${banLD.id}" class="underline font-semibold text-[#78350f]">${banLD.ten}</button>.
              </div>
            ` : bp.lanhDao?.length ? `
              <table class="w-full text-left border-collapse text-[13px]">
                <thead class="border-b border-[#e5e7eb] text-[12px] text-[#6b7280]">
                  <tr><th class="py-1.5 pr-3 font-medium">Nhân sự</th><th class="py-1.5 pr-3 font-medium">Vai trò</th><th class="py-1.5 pr-3 font-medium">Từ ngày</th><th class="py-1.5 pr-3 font-medium">Số QĐ</th><th class="py-1.5 font-medium">Đại diện PL</th></tr>
                </thead>
                <tbody class="divide-y divide-[#f1f5f9]">
                  ${bp.lanhDao.map(ld => `
                    <tr>
                      <td class="py-2 pr-3 font-medium text-[#111827]">${ld.hoTen}</td>
                      <td class="py-2 pr-3 text-[#374151]">${ld.vaiTro}</td>
                      <td class="py-2 pr-3 font-mono text-[12px]">${ld.tuNgay}</td>
                      <td class="py-2 pr-3 font-mono text-[12px] text-[#6b7280]">${ld.soQD || '-'}</td>
                      <td class="py-2">${ld.daiDien ? '<span class="rounded-full border border-[#bbf7d0] bg-[#f0fdf4] px-2 py-0.5 text-[11px] font-semibold text-[#15803d]">Có</span>' : '-'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            ` : `<div class="text-[13px] text-[#6b7280]">Chưa có dữ liệu lãnh đạo trực tiếp.</div>`}
          </div>
        </section>

        <!-- Cơ sở trực thuộc (chỉ hiện ở Cấp 1) -->
        ${cap === 1 ? `
          <section class="rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
            <div class="px-4 py-2.5 border-b border-[#f1f5f9] flex items-center justify-between">
              <span class="text-[13px] font-semibold text-[#111827]">Cơ sở trực thuộc (${ownedDiaDiem.length})</span>
              <button id="btnAddDiaDiemFromDetail" class="h-7 rounded-[6px] border border-[#0075e1] px-2.5 text-[12px] font-medium text-[#0075e1] hover:bg-[#eff6ff]">+ Thêm cơ sở</button>
            </div>
            <div class="divide-y divide-[#f1f5f9]">
              ${ownedDiaDiem.map(d => `
                <div class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <div>
                    <span class="font-mono font-semibold text-[#0075e1]">${d.ma}</span>
                    <span class="mx-1.5 text-[#d1d5db]">-</span>
                    <span class="font-medium text-[#111827]">${d.ten}</span>
                    <div class="text-[12px] text-[#6b7280] mt-0.5">${d.diaChi}</div>
                  </div>
                  <span class="rounded-full border px-2 py-0.5 text-[11px] font-medium ${d.loai === 'TRU_SO_CHINH' ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]' : 'border-[#e5e7eb] bg-[#f8fafc] text-[#4b5563]'}">${loaiDiaDiemLabel(d.loai)}</span>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}
      </div>
    `;

    host.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedBoPhanId = btn.getAttribute('data-jump');
        getAncestors(state.selectedBoPhanId).forEach(a => state.expanded.add(a.id));
        renderBoPhanBody(getActiveBoPhanList(), getFilteredSet(getActiveBoPhanList()));
      });
    });
    host.querySelectorAll('[data-copy]').forEach(btn => {
      btn.addEventListener('click', () => copyText(btn.getAttribute('data-copy')));
    });
    const addDdBtn = document.getElementById('btnAddDiaDiemFromDetail');
    if (addDdBtn) addDdBtn.addEventListener('click', () => openDiaDiemModal(null, bp.id));
  }

  function renderBlockView(activeList) {
    const root = getBoPhan('iuh');
    const directCap2 = activeList.filter(b => b.parentId === 'iuh' && getCap(b) === 2);
    const childCap1 = activeList.filter(b => b.parentId === 'iuh' && getCap(b) === 1);

    const groups = [
      { title: 'Ban lãnh đạo & Hội đồng', items: directCap2.filter(b => ['l-ban', 'l-hoidong'].includes(b.idLoai)) },
      { title: 'Phòng chức năng', items: directCap2.filter(b => b.idLoai === 'l-phong') },
      { title: 'Khoa đào tạo', items: directCap2.filter(b => b.idLoai === 'l-khoa') },
      { title: 'Viện, Trung tâm & Đơn vị khác', items: directCap2.filter(b => ['l-vien', 'l-tt', 'l-khac'].includes(b.idLoai)) },
    ];

    const host = document.getElementById('blockHost');
    host.innerHTML = `
      <div class="min-w-[820px] flex flex-col items-center gap-4">
        <div data-jump="iuh" class="cursor-pointer rounded-[10px] border-2 border-[#1F3A68] bg-[#F3F6FA] px-6 py-3 text-center shadow-xs hover:shadow">
          <div class="text-[11px] font-semibold uppercase tracking-wide text-[#1F3A68]">Cấp 1 – Điều hành · Cơ sở đào tạo</div>
          <div class="text-[15px] font-bold text-[#111827] mt-0.5">${root.ten}</div>
          <div class="text-[12px] text-[#6b7280] mt-0.5">${root.soNhanSu} nhân sự · ${state.diaDiem.filter(d => d.idBoPhan === 'iuh').length} cơ sở</div>
        </div>
        <div class="w-px h-5 bg-[#cbd5e1]"></div>
        <div class="grid grid-cols-1 ${childCap1.length ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4 w-full">
          <div class="${childCap1.length ? 'md:col-span-1' : 'md:col-span-2'} rounded-[10px] border border-[#EADFCC] bg-[#FAF6EF] p-3.5 space-y-3">
            <div class="text-[12px] font-semibold text-[#7E5617] border-b border-[#EADFCC] pb-1.5">Khối trực thuộc TP.HCM (Tầng 2 · Cấp 2)</div>
            ${groups.map(g => `
              <div>
                <div class="text-[11px] font-semibold uppercase tracking-wide text-[#6b7280] mb-1">${g.title} (${g.items.length})</div>
                <div class="space-y-1">
                  ${g.items.map(n => `
                    <div data-jump="${n.id}" class="cursor-pointer rounded-[6px] border border-[#EADFCC] bg-white px-2.5 py-1.5 text-[12px] hover:border-[#9A6A1F] flex items-center justify-between gap-2">
                      <span class="font-medium text-[#111827] truncate">${n.ten}</span>
                      <span class="shrink-0 font-mono text-[11px] text-[#7E5617]">${n.ma}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>

          ${childCap1.map(c1 => `
            <div class="rounded-[10px] border border-[#D6DEEA] bg-[#F3F6FA] p-3.5 space-y-2.5">
              <div data-jump="${c1.id}" class="cursor-pointer border-b border-[#D6DEEA] pb-2">
                <div class="text-[11px] font-semibold text-[#1F3A68]">Cấp 1 – Điều hành · Không có pháp nhân riêng</div>
                <div class="text-[14px] font-bold text-[#111827]">${c1.ten}</div>
              </div>
              <div class="space-y-1.5">
                ${activeList.filter(b => b.parentId === c1.id).map(sub => `
                  <div data-jump="${sub.id}" class="cursor-pointer rounded-[6px] border border-[#D6DEEA] bg-white px-2.5 py-1.5 text-[12px] hover:border-[#1F3A68]">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-medium text-[#111827] truncate">${sub.ten}</span>
                      <span class="shrink-0 text-[11px] text-[#7E5617]">Tầng ${getDepth(sub.id)} · C2</span>
                    </div>
                    ${activeList.filter(leaf => leaf.parentId === sub.id).map(leaf => `
                      <div class="mt-1 pl-2 border-l-2 border-[#D9E3DC] text-[11px] text-[#4F6F5A]">${leaf.ten} (Tầng ${getDepth(leaf.id)} · C3)</div>
                    `).join('')}
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    host.querySelectorAll('[data-jump]').forEach(el => {
      el.addEventListener('click', () => {
        state.selectedBoPhanId = el.getAttribute('data-jump');
        state.viewMode = 'tree';
        getAncestors(state.selectedBoPhanId).forEach(a => state.expanded.add(a.id));
        renderBoPhanScreen();
      });
    });
  }

  function renderTableView(activeList, filterSet) {
    const rows = activeList.filter(b => !filterSet || filterSet.has(b.id));
    const host = document.getElementById('tableHost');
    host.innerHTML = `
      <table class="w-full text-left border-collapse text-[13px]">
        <thead class="sticky top-0 bg-[#f8fafc] border-b border-[#e5e7eb] text-[12px] text-[#374151]">
          <tr>
            <th class="px-3 py-2.5 font-semibold w-12 text-center">#</th>
            <th class="px-3 py-2.5 font-semibold">Mã đơn vị</th>
            <th class="px-3 py-2.5 font-semibold">Tên đơn vị</th>
            <th class="px-3 py-2.5 font-semibold">Loại đơn vị</th>
            <th class="px-3 py-2.5 font-semibold">Cấp đơn vị</th>
            <th class="px-3 py-2.5 font-semibold text-center">Độ sâu cây</th>
            <th class="px-3 py-2.5 font-semibold">Đơn vị điều hành</th>
            <th class="px-3 py-2.5 font-semibold">Cơ sở</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#f1f5f9]">
          ${rows.map((bp, i) => {
            const cap = getCap(bp);
            const dh = getDieuHanh(bp.id);
            const dd = getResolvedDiaDiem(bp);
            return `
              <tr data-jump="${bp.id}" class="cursor-pointer hover:bg-[#eff6ff]/60">
                <td class="px-3 py-2 text-center text-[12px] text-[#6b7280]">${i + 1}</td>
                <td class="px-3 py-2 font-mono font-semibold text-[#0075e1]">${bp.ma}</td>
                <td class="px-3 py-2 font-medium text-[#111827]">${bp.ten}</td>
                <td class="px-3 py-2 text-[#4b5563]">${getLoai(bp.idLoai)?.ten || '-'}</td>
                <td class="px-3 py-2"><span class="rounded-full border px-2 py-0.5 text-[11px] font-semibold ${capBadgeClass(cap)}">${DATA.CAP_LABEL[cap]}</span></td>
                <td class="px-3 py-2 text-center font-mono text-[12px] text-[#4b5563]">Tầng ${getDepth(bp.id)}</td>
                <td class="px-3 py-2 text-[#4b5563]">${dh ? dh.ten : '-'}</td>
                <td class="px-3 py-2 text-[#6b7280]">${dd ? dd.ten : '-'}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
    host.querySelectorAll('[data-jump]').forEach(tr => {
      tr.addEventListener('click', () => {
        state.selectedBoPhanId = tr.getAttribute('data-jump');
        state.viewMode = 'tree';
        getAncestors(state.selectedBoPhanId).forEach(a => state.expanded.add(a.id));
        renderBoPhanScreen();
      });
    });
  }

  // ===== MÀN 2: THÔNG TIN CƠ SỞ ĐÀO TẠO =====
  function renderPhapNhanScreen() {
    const hs = DATA.hoSoPhapNhan;
    document.getElementById('mainContent').innerHTML = `
      <div class="h-full overflow-y-auto scrollbar space-y-3">
        <!-- asc-co-so-dao-tao-overview -->
        <div class="relative overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white">
          ${WAVE_BG}
          <div class="relative flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5">
            <div class="shrink-0 rounded-full bg-gradient-to-br from-[#dbeafe] via-[#0075e1] to-[#005bb5] p-[3px] shadow-sm">
              <div class="h-14 w-14 rounded-full bg-white flex items-center justify-center font-bold text-[#0075e1] text-[15px]">IUH</div>
            </div>

            <div class="flex min-w-0 flex-[1_1_280px] flex-col gap-1">
              <h2 class="truncate text-[16px] font-semibold uppercase leading-tight text-[#111827]">${hs.tenBoPhan}</h2>
              <span class="truncate text-[13px] text-[#6b7280]">${hs.tenTiengAnh}</span>
              <div class="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px]">
                <span class="text-[#6b7280]">Mã đơn vị:</span>
                <span class="font-semibold text-[#0075e1] font-mono">${hs.maBoPhan}</span>
                <span class="text-[#d1d5db]">-</span>
                <span class="text-[#6b7280]">Viết tắt:</span>
                <span class="font-semibold text-[#111827]">${hs.vietTat}</span>
              </div>
              <div class="mt-0.5 flex flex-wrap items-center gap-1.5">
                <span title="Loại pháp nhân" class="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 text-[11px] font-semibold text-[#1d4ed8]">${hs.loaiPhapNhan}</span>
                <span class="rounded-full border border-[#dbeafe] bg-[#eff6ff] px-2 py-0.5 text-[11px] font-semibold text-[#005bb5]">${hs.phanLoai}</span>
                <span class="rounded-full border border-[#dbeafe] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#005bb5]">${hs.loaiHinhTruong}</span>
              </div>
            </div>

            <div class="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:ml-auto xl:flex xl:w-auto xl:gap-0 xl:divide-x xl:divide-[#e5e7eb]">
              <div class="xl:px-3.5">
                <div class="text-[12px] text-[#6b7280]">Loại hình cơ sở</div>
                <div class="text-[13px] font-semibold text-[#111827]">${hs.loaiHinhCoSo}</div>
              </div>
              <div class="xl:px-3.5">
                <div class="text-[12px] text-[#6b7280]">Cơ quan quản lý trực tiếp</div>
                <div class="text-[13px] font-semibold text-[#111827]">${hs.coQuanQuanLy}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-2 gap-3">
          <section class="rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
            <div class="px-4 py-2.5 border-b border-[#f1f5f9] text-[13px] font-semibold text-[#111827]">Thành lập và cấp phép</div>
            <div class="p-4 grid grid-cols-2 gap-3 text-[13px]">
              <div><div class="text-[12px] text-[#6b7280]">Số QĐ thành lập</div><div class="font-medium text-[#111827]">${hs.soQDThanhLap}</div></div>
              <div><div class="text-[12px] text-[#6b7280]">Ngày ký QĐ thành lập</div><div class="font-medium text-[#111827]">${hs.ngayKyQDThanhLap}</div></div>
              <div><div class="text-[12px] text-[#6b7280]">Số điện thoại</div><div class="font-medium text-[#111827]">${hs.dienThoai}</div></div>
              <div><div class="text-[12px] text-[#6b7280]">Email</div><div class="font-medium text-[#111827]">${hs.email}</div></div>
              <div class="col-span-2"><div class="text-[12px] text-[#6b7280]">Địa chỉ trụ sở chính</div><div class="font-medium text-[#111827]">${hs.diaChi}</div></div>
            </div>
          </section>

          <section class="rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
            <div class="px-4 py-2.5 border-b border-[#f1f5f9] text-[13px] font-semibold text-[#111827]">Tài chính</div>
            <div class="p-4 space-y-3 text-[13px]">
              <div><span class="text-[12px] text-[#6b7280]">Mã số thuế:</span> <strong class="font-mono text-[#111827]">${hs.maSoThue}</strong></div>
              <div class="space-y-2">
                ${hs.taiKhoanNganHang.map(tk => `
                  <div class="rounded-[6px] border border-[#e5e7eb] bg-[#f8fafc] px-3 py-2 text-[12px]">
                    <div class="font-semibold text-[#111827]">${tk.nganHang}</div>
                    <div class="font-mono text-[#0075e1]">${tk.soTK} <span class="text-[#6b7280] font-sans">— ${tk.tenTK}</span></div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        </div>

        <section class="rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
          <div class="px-4 py-2.5 border-b border-[#f1f5f9] text-[13px] font-semibold text-[#111827]">Lịch sử tên đơn vị</div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-[13px]">
              <thead class="bg-[#f8fafc] border-b border-[#e5e7eb] text-[12px] text-[#374151]">
                <tr><th class="px-4 py-2 font-semibold">Tên cũ</th><th class="px-4 py-2 font-semibold">Tên tiếng Anh cũ</th><th class="px-4 py-2 font-semibold">Số quyết định</th><th class="px-4 py-2 font-semibold">Ngày ký</th></tr>
              </thead>
              <tbody class="divide-y divide-[#f1f5f9]">
                ${hs.lichSuDoiTen.map(r => `
                  <tr><td class="px-4 py-2.5 font-medium text-[#111827]">${r.tenCu}</td><td class="px-4 py-2.5 text-[#6b7280]">${r.tenTiengAnhCu || '-'}</td><td class="px-4 py-2.5 font-mono text-[12px]">${r.soQD}</td><td class="px-4 py-2.5 font-mono text-[12px]">${r.ngayKy}</td></tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  // ===== MÀN 3: CƠ SỞ =====
  function renderDiaDiemScreen() {
    const rows = state.allowMultipleCap1 ? state.diaDiem : state.diaDiem.filter(d => d.idBoPhan === 'iuh');
    document.getElementById('mainContent').innerHTML = `
      <div class="flex flex-col h-full min-h-0 rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e7eb] px-3.5 py-2.5 shrink-0">
          <span class="text-[13px] font-semibold text-[#111827]">Danh sách cơ sở (${rows.length})</span>
          <button id="btnAddDiaDiem" class="h-8 inline-flex items-center gap-1.5 rounded-[6px] bg-[#0075e1] px-3 text-[13px] font-medium text-white hover:bg-[#005bb5]">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span>Thêm mới</span>
          </button>
        </div>
        <div class="flex-1 overflow-auto scrollbar">
          <table class="w-full text-left border-collapse text-[13px]">
            <thead class="sticky top-0 bg-[#f8fafc] border-b border-[#e5e7eb] text-[12px] text-[#374151]">
              <tr>
                <th class="px-3 py-2.5 font-semibold w-12 text-center">#</th>
                <th class="px-3 py-2.5 font-semibold w-28">Thao tác</th>
                <th class="px-3 py-2.5 font-semibold">Mã cơ sở</th>
                <th class="px-3 py-2.5 font-semibold">Tên cơ sở</th>
                ${state.allowMultipleCap1 ? '<th class="px-3 py-2.5 font-semibold">Đơn vị sở hữu</th>' : ''}
                <th class="px-3 py-2.5 font-semibold">Loại cơ sở</th>
                <th class="px-3 py-2.5 font-semibold">Tỉnh / Thành phố</th>
                <th class="px-3 py-2.5 font-semibold">Địa chỉ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#f1f5f9]">
              ${rows.map((d, i) => {
                const isTSC = d.loai === 'TRU_SO_CHINH';
                return `
                  <tr class="hover:bg-[#f8fafc]">
                    <td class="px-3 py-2 text-center text-[12px] text-[#6b7280]">${i + 1}</td>
                    <td class="px-3 py-2 space-x-2 text-[12px]">
                      <button data-edit-dd="${d.id}" class="text-[#0075e1] hover:underline font-medium">Sửa</button>
                      ${isTSC ? '<span class="text-[#cbd5e1]" title="Trụ sở chính không được xóa">Xóa</span>' : `<button data-del-dd="${d.id}" class="text-[#dc2626] hover:underline font-medium">Xóa</button>`}
                    </td>
                    <td class="px-3 py-2 font-mono font-semibold text-[#0075e1]">${d.ma}</td>
                    <td class="px-3 py-2 font-medium text-[#111827]">${d.ten}</td>
                    ${state.allowMultipleCap1 ? `<td class="px-3 py-2 text-[#4b5563]">${getBoPhan(d.idBoPhan)?.ten || '-'}</td>` : ''}
                    <td class="px-3 py-2"><span class="rounded-full border px-2 py-0.5 text-[11px] font-medium ${isTSC ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]' : 'border-[#e5e7eb] bg-[#f8fafc] text-[#4b5563]'}">${loaiDiaDiemLabel(d.loai)}</span></td>
                    <td class="px-3 py-2 text-[#4b5563]">${d.tinhThanh || '-'}</td>
                    <td class="px-3 py-2 text-[#6b7280]">${d.diaChi || '-'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btnAddDiaDiem').addEventListener('click', () => openDiaDiemModal(null, 'iuh'));
    document.querySelectorAll('[data-edit-dd]').forEach(btn => btn.addEventListener('click', () => openDiaDiemModal(getDiaDiem(btn.getAttribute('data-edit-dd')))));
    document.querySelectorAll('[data-del-dd]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.diaDiem = state.diaDiem.filter(d => d.id !== btn.getAttribute('data-del-dd'));
        toast('Đã xóa cơ sở.');
        renderDiaDiemScreen();
      });
    });
  }

  // ===== MÀN 4: LOẠI ĐƠN VỊ =====
  function renderLoaiBoPhanScreen() {
    document.getElementById('mainContent').innerHTML = `
      <div class="flex flex-col h-full min-h-0 rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e7eb] px-3.5 py-2.5 shrink-0">
          <span class="text-[13px] font-semibold text-[#111827]">Danh mục loại đơn vị (${state.loaiBoPhan.length})</span>
          <button id="btnAddLoai" class="h-8 inline-flex items-center gap-1.5 rounded-[6px] bg-[#0075e1] px-3 text-[13px] font-medium text-white hover:bg-[#005bb5]">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span>Thêm mới</span>
          </button>
        </div>
        <div class="flex-1 overflow-auto scrollbar">
          <table class="w-full text-left border-collapse text-[13px]">
            <thead class="sticky top-0 bg-[#f8fafc] border-b border-[#e5e7eb] text-[12px] text-[#374151]">
              <tr>
                <th class="px-3 py-2.5 font-semibold w-12 text-center">#</th>
                <th class="px-3 py-2.5 font-semibold w-20">Thao tác</th>
                <th class="px-3 py-2.5 font-semibold">Mã loại</th>
                <th class="px-3 py-2.5 font-semibold">Tên loại đơn vị</th>
                <th class="px-3 py-2.5 font-semibold">Cấp đơn vị</th>
                ${state.allowMultipleCap1 ? '<th class="px-3 py-2.5 font-semibold">Loại pháp nhân</th>' : ''}
                <th class="px-3 py-2.5 font-semibold">Ghi chú</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#f1f5f9]">
              ${state.loaiBoPhan.map((l, i) => `
                <tr class="hover:bg-[#f8fafc]">
                  <td class="px-3 py-2 text-center text-[12px] text-[#6b7280]">${i + 1}</td>
                  <td class="px-3 py-2 text-[12px]"><button data-edit-loai="${l.id}" class="text-[#0075e1] hover:underline font-medium">Sửa</button></td>
                  <td class="px-3 py-2 font-mono font-semibold text-[#0075e1]">${l.ma}</td>
                  <td class="px-3 py-2 font-medium text-[#111827]">${l.ten}</td>
                  <td class="px-3 py-2"><span class="rounded-full border px-2 py-0.5 text-[11px] font-semibold ${capBadgeClass(l.cap)}">${DATA.CAP_LABEL[l.cap]}</span></td>
                  ${state.allowMultipleCap1 ? `<td class="px-3 py-2">${l.loaiPhapNhan ? `<span class="rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2 py-0.5 text-[11px] font-semibold text-[#1d4ed8]">${phapNhanLabel(l.loaiPhapNhan)}</span>` : '<span class="text-[#9ca3af]">-</span>'}</td>` : ''}
                  <td class="px-3 py-2 text-[#6b7280] text-[12px]">${l.note || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('btnAddLoai').addEventListener('click', () => openLoaiModal(null));
    document.querySelectorAll('[data-edit-loai]').forEach(btn => btn.addEventListener('click', () => openLoaiModal(getLoai(btn.getAttribute('data-edit-loai')))));
  }

  // ===== MÀN 5: ĐỐI CHIẾU 108 DÒNG IUH =====
  function renderAuditScreen() {
    const badgeMap = {
      danger: 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]',
      warn: 'border-[#fde68a] bg-[#fffbeb] text-[#b45309]',
      info: 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]',
      ok: 'border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]',
    };
    document.getElementById('mainContent').innerHTML = `
      <div class="h-full overflow-y-auto scrollbar space-y-3">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="rounded-[10px] border border-[#e5e7eb] bg-white p-3.5"><div class="text-[12px] text-[#6b7280]">Tổng dòng danh sách IUH</div><div class="text-2xl font-bold font-mono text-[#0075e1]">108</div></div>
          <div class="rounded-[10px] border border-[#e5e7eb] bg-white p-3.5"><div class="text-[12px] text-[#6b7280]">Đơn vị cũ (DM_DonVi)</div><div class="text-2xl font-bold font-mono text-[#111827]">6</div></div>
          <div class="rounded-[10px] border border-[#e5e7eb] bg-white p-3.5"><div class="text-[12px] text-[#6b7280]">Đơn vị cấp 1 có bộ máy</div><div class="text-2xl font-bold font-mono text-[#1F3A68]">3</div></div>
          <div class="rounded-[10px] border border-[#e5e7eb] bg-white p-3.5"><div class="text-[12px] text-[#6b7280]">Dòng cần làm sạch / xác nhận</div><div class="text-2xl font-bold font-mono text-[#b45309]">48</div></div>
        </div>

        <section class="rounded-[10px] border border-[#e5e7eb] bg-white overflow-hidden">
          <div class="px-4 py-2.5 border-b border-[#e5e7eb] bg-[#f8fafc] text-[13px] font-semibold text-[#111827]">
            Phân loại làm sạch dữ liệu trước khi chuyển đổi (Danh-sach-phong-ban.xlsx)
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-[13px]">
              <thead class="border-b border-[#e5e7eb] text-[12px] text-[#374151]">
                <tr><th class="px-4 py-2.5 font-semibold">Nhóm dữ liệu</th><th class="px-4 py-2.5 font-semibold text-center">Số dòng</th><th class="px-4 py-2.5 font-semibold">Ví dụ thực tế</th><th class="px-4 py-2.5 font-semibold">Hướng xử lý</th></tr>
              </thead>
              <tbody class="divide-y divide-[#f1f5f9]">
                ${DATA.legacyAudit.map(a => `
                  <tr>
                    <td class="px-4 py-2.5"><span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeMap[a.status]}">${a.nhom}</span></td>
                    <td class="px-4 py-2.5 text-center font-mono font-bold text-[#111827]">${a.soDong}</td>
                    <td class="px-4 py-2.5 text-[#4b5563] text-[12px]">${a.viDu}</td>
                    <td class="px-4 py-2.5 text-[#111827] font-medium text-[12px]">${a.xuLy}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  // ===== MODALS =====
  function showModal(title, bodyHtml, onSave) {
    const backdrop = document.getElementById('modalBackdrop');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;
    backdrop.classList.remove('hidden');

    const close = () => backdrop.classList.add('hidden');
    document.getElementById('modalClose').onclick = close;
    document.getElementById('modalCancel').onclick = close;
    document.getElementById('modalSave').onclick = () => { if (onSave() !== false) close(); };
  }

  function openAddBoPhanModal() {
    const allowedLoai = state.loaiBoPhan.filter(l => state.allowMultipleCap1 || l.cap !== 1);
    const body = `
      <div class="space-y-3.5 text-[13px]">
        <div>
          <label class="block text-[12px] font-medium text-[#374151] mb-1">Loại đơn vị <span class="text-red-500">*</span></label>
          <select id="mBpLoai" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]">
            ${allowedLoai.map(l => `<option value="${l.id}">${l.ten} (${DATA.CAP_LABEL[l.cap]})</option>`).join('')}
          </select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[12px] font-medium text-[#374151] mb-1">Mã đơn vị <span class="text-red-500">*</span></label>
            <input id="mBpMa" type="text" placeholder="Nhập mã đơn vị" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]" />
          </div>
          <div>
            <label class="block text-[12px] font-medium text-[#374151] mb-1">Tên đơn vị <span class="text-red-500">*</span></label>
            <input id="mBpTen" type="text" placeholder="Nhập tên đơn vị" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]" />
          </div>
        </div>
        <div>
          <label class="block text-[12px] font-medium text-[#374151] mb-1">Trực thuộc đơn vị <span class="text-red-500">*</span></label>
          <select id="mBpParent" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]"></select>
        </div>
        <div id="mBpDiaDiemWrap">
          <label class="block text-[12px] font-medium text-[#374151] mb-1">Cơ sở đặt tại</label>
          <select id="mBpDiaDiem" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]">
            ${state.diaDiem.map(d => `<option value="${d.id}">${d.ten}</option>`).join('')}
          </select>
        </div>
      </div>
    `;

    showModal('Thêm mới đơn vị', body, () => {
      const idLoai = document.getElementById('mBpLoai').value;
      const ma = document.getElementById('mBpMa').value.trim();
      const ten = document.getElementById('mBpTen').value.trim();
      const parentId = document.getElementById('mBpParent').value || 'iuh';
      const cap = getLoai(idLoai).cap;
      if (!ma || !ten) { toast('Vui lòng nhập đầy đủ Mã và Tên đơn vị.', true); return false; }
      const id = 'bp-' + Date.now();
      state.boPhan.push({
        id, parentId, ma, ten, vietTat: ma, idLoai,
        idDiaDiem: cap === 3 ? null : document.getElementById('mBpDiaDiem').value,
        soNhanSu: 0, isLanhDao: false, isDaoTao: cap === 3, lanhDao: [],
      });
      state.selectedBoPhanId = id;
      getAncestors(id).forEach(a => state.expanded.add(a.id));
      toast(`Thêm mới đơn vị "${ten}" thành công.`);
      renderBoPhanScreen();
    });

    const syncByLoai = () => {
      const cap = getLoai(document.getElementById('mBpLoai').value).cap;
      const validParents = getActiveBoPhanList().filter(b => {
        const pCap = getCap(b);
        if (cap === 1) return pCap === 1;
        if (cap === 2) return pCap === 1 || pCap === 2;
        return pCap === 2;
      });
      document.getElementById('mBpParent').innerHTML = validParents.map(p => `<option value="${p.id}">${p.ten}</option>`).join('');
      document.getElementById('mBpDiaDiemWrap').classList.toggle('hidden', cap === 3);
    };
    document.getElementById('mBpLoai').addEventListener('change', syncByLoai);
    syncByLoai();
  }

  function openDiaDiemModal(existing, defaultOwnerId) {
    const isTSC = existing?.loai === 'TRU_SO_CHINH';
    const loaiOpts = DATA.LOAI_DIA_DIEM_OPTIONS.filter(o => existing ? true : o.value !== 'TRU_SO_CHINH');
    const body = `
      <div class="space-y-3.5 text-[13px]">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[12px] font-medium text-[#374151] mb-1">Mã cơ sở <span class="text-red-500">*</span></label>
            <input id="mDdMa" type="text" value="${existing?.ma || ''}" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]" />
          </div>
          <div>
            <label class="block text-[12px] font-medium text-[#374151] mb-1">Loại cơ sở <span class="text-red-500">*</span></label>
            <select id="mDdLoai" ${isTSC ? 'disabled' : ''} class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px] disabled:bg-[#f3f4f6]">
              ${loaiOpts.map(o => `<option value="${o.value}" ${existing?.loai === o.value ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-[12px] font-medium text-[#374151] mb-1">Tên cơ sở ${isTSC ? '<span class="text-[#6b7280] font-normal">(đồng bộ theo tên đơn vị)</span>' : '<span class="text-red-500">*</span>'}</label>
          <input id="mDdTen" type="text" value="${existing?.ten || ''}" ${isTSC ? 'disabled' : ''} class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px] disabled:bg-[#f3f4f6]" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[12px] font-medium text-[#374151] mb-1">Tỉnh / Thành phố</label>
            <input id="mDdTinh" type="text" value="${existing?.tinhThanh || 'TP. Hồ Chí Minh'}" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]" />
          </div>
          <div>
            <label class="block text-[12px] font-medium text-[#374151] mb-1">Địa chỉ</label>
            <input id="mDdDiaChi" type="text" value="${existing?.diaChi || ''}" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]" />
          </div>
        </div>
      </div>
    `;
    showModal(existing ? `Cập nhật cơ sở ${existing.ma}` : 'Thêm mới cơ sở', body, () => {
      const ma = document.getElementById('mDdMa').value.trim();
      const ten = document.getElementById('mDdTen').value.trim();
      const loai = document.getElementById('mDdLoai').value;
      const tinhThanh = document.getElementById('mDdTinh').value.trim();
      const diaChi = document.getElementById('mDdDiaChi').value.trim();
      if (!ma || !ten) { toast('Vui lòng nhập đầy đủ Mã và Tên cơ sở.', true); return false; }
      if (existing) {
        existing.ma = ma; existing.ten = ten; existing.tinhThanh = tinhThanh; existing.diaChi = diaChi;
        toast('Cập nhật cơ sở thành công.');
      } else {
        state.diaDiem.push({ id: 'dd-' + Date.now(), ma, ten, loai, idBoPhan: defaultOwnerId || 'iuh', tinhThanh, diaChi, soThuTu: state.diaDiem.length + 1, hienThi: true });
        toast('Thêm mới cơ sở thành công.');
      }
      renderActiveMenu();
    });
  }

  function openLoaiModal(existing) {
    const isSuaCap1 = existing?.cap === 1;
    const capOpts = [1, 2, 3].filter(c => state.allowMultipleCap1 || isSuaCap1 || c !== 1);
    const body = `
      <div class="space-y-3.5 text-[13px]">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="block text-[12px] font-medium text-[#374151] mb-1">Mã loại đơn vị <span class="text-red-500">*</span></label><input id="mLMa" type="text" value="${existing?.ma || ''}" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]" /></div>
          <div><label class="block text-[12px] font-medium text-[#374151] mb-1">Tên loại đơn vị <span class="text-red-500">*</span></label><input id="mLTen" type="text" value="${existing?.ten || ''}" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]" /></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-[12px] font-medium text-[#374151] mb-1">Cấp đơn vị <span class="text-red-500">*</span></label>
            <select id="mLCap" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]">
              ${capOpts.map(c => `<option value="${c}" ${existing?.cap === c ? 'selected' : ''}>${DATA.CAP_LABEL[c]}</option>`).join('')}
            </select>
          </div>
          <div id="mLPNWrap">
            <label class="block text-[12px] font-medium text-[#374151] mb-1">Loại pháp nhân</label>
            <select id="mLPN" class="h-9 w-full rounded-[6px] border border-[#d1d5db] px-2.5 text-[13px]">
              ${DATA.LOAI_PHAP_NHAN_OPTIONS.map(o => `<option value="${o.value}" ${(existing?.loaiPhapNhan || '') === o.value ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    `;
    showModal(existing ? `Cập nhật loại đơn vị ${existing.ma}` : 'Thêm mới loại đơn vị', body, () => {
      const ma = document.getElementById('mLMa').value.trim();
      const ten = document.getElementById('mLTen').value.trim();
      const cap = Number(document.getElementById('mLCap').value);
      const loaiPhapNhan = cap === 1 ? (state.allowMultipleCap1 ? document.getElementById('mLPN').value : (existing?.loaiPhapNhan || '')) : '';
      if (!ma || !ten) { toast('Vui lòng nhập đầy đủ Mã và Tên loại đơn vị.', true); return false; }
      if (existing) {
        existing.ma = ma; existing.ten = ten; existing.cap = cap; existing.loaiPhapNhan = loaiPhapNhan;
        toast('Cập nhật loại đơn vị thành công.');
      } else {
        state.loaiBoPhan.push({ id: 'l-' + Date.now(), ma, ten, vietTat: ma, cap, loaiPhapNhan, soThuTu: state.loaiBoPhan.length + 1, hienThi: true, note: '' });
        toast('Thêm mới loại đơn vị thành công.');
      }
      renderLoaiBoPhanScreen();
    });

    const togglePN = () => {
      const show = state.allowMultipleCap1 && Number(document.getElementById('mLCap').value) === 1;
      document.getElementById('mLPNWrap').classList.toggle('hidden', !show);
    };
    document.getElementById('mLCap').addEventListener('change', togglePN);
    togglePN();
  }

  function renderActiveMenu() {
    document.getElementById('pageTitle').textContent = MENU_TITLES[state.activeMenu] || 'Cơ cấu tổ chức';
    document.querySelectorAll('aside [data-menu]').forEach(btn => {
      const active = btn.getAttribute('data-menu') === state.activeMenu;
      btn.className = active
        ? 'w-full flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left text-[13px] font-semibold bg-[#eff6ff] text-[#0075e1]'
        : 'w-full flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-left text-[13px] font-medium text-[#374151] hover:bg-[#f3f4f6]';
    });
    if (state.activeMenu === 'bo-phan') renderBoPhanScreen();
    else if (state.activeMenu === 'phap-nhan') renderPhapNhanScreen();
    else if (state.activeMenu === 'dia-diem') renderDiaDiemScreen();
    else if (state.activeMenu === 'loai-bo-phan') renderLoaiBoPhanScreen();
    else renderAuditScreen();
  }

  document.querySelectorAll('[data-menu]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeMenu = btn.getAttribute('data-menu');
      renderActiveMenu();
    });
  });

  const multiSwitch = document.getElementById('multiCap1Switch');
  multiSwitch.checked = state.allowMultipleCap1;
  multiSwitch.addEventListener('change', () => {
    state.allowMultipleCap1 = multiSwitch.checked;
    if (!state.allowMultipleCap1 && state.capFilter === '1') state.capFilter = '';
    renderActiveMenu();
  });

  renderActiveMenu();
})();
