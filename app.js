(function () {
  const DATA = window.IUH_DATA;

  // In-memory mutable state cho bản demo tương tác
  const state = {
    allowMultipleCap1: true,
    activeMenu: 'bo-phan',
    viewMode: 'tree', // 'tree' | 'block' | 'table'
    selectedBoPhanId: 'iuh',
    expanded: new Set(['iuh', 'cntt', 'kck', 'kkho', 'phqn', 'kcn-phqn', 'csth']),
    search: '',
    capFilter: '',
    loaiBoPhan: structuredClone(DATA.loaiBoPhan),
    diaDiem: structuredClone(DATA.diaDiem),
    boPhan: structuredClone(DATA.boPhan),
  };

  // Helpers
  const getLoai = id => state.loaiBoPhan.find(l => l.id === id);
  const getDiaDiem = id => state.diaDiem.find(d => d.id === id);
  const getBoPhan = id => state.boPhan.find(b => b.id === id);
  const getCap = bp => getLoai(bp.idLoai)?.cap ?? 2;
  const getPhapNhan = bp => getLoai(bp.idLoai)?.loaiPhapNhan || '';
  const getChildren = parentId => state.boPhan.filter(b => b.parentId === parentId);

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

  function capIcon(cap) {
    if (cap === 1) {
      return `<svg class="w-4 h-4 shrink-0 text-[#1F3A68]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>`;
    }
    if (cap === 2) {
      return `<svg class="w-4 h-4 shrink-0 text-[#9A6A1F]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`;
    }
    return `<svg class="w-4 h-4 shrink-0 text-[#4F6F5A]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
  }

  function capBadgeClass(cap) {
    if (cap === 1) return 'border-[#D6DEEA] bg-[#F3F6FA] text-[#1F3A68]';
    if (cap === 2) return 'border-[#EADFCC] bg-[#FAF6EF] text-[#7E5617]';
    return 'border-[#D9E3DC] bg-[#F4F7F5] text-[#4F6F5A]';
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  // Filter visible nodes when AllowMultipleCap1 is toggled off (single-entity mode preview)
  function getActiveBoPhanList() {
    if (state.allowMultipleCap1) return state.boPhan;
    // Ở chế độ trường đơn lẻ (tắt nhiều cấp 1), ẩn các nhánh Phân hiệu cấp 1 con để BA so sánh trực tiếp
    const hiddenCap1Ids = new Set(state.boPhan.filter(b => b.parentId !== null && getCap(b) === 1).map(b => b.id));
    return state.boPhan.filter(b => {
      if (hiddenCap1Ids.has(b.id)) return false;
      return !getAncestors(b.id).some(a => hiddenCap1Ids.has(a.id));
    });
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

  // ===== RENDER: MÀN 1 — CƠ CẤU TỔ CHỨC =====
  function renderBoPhanScreen() {
    const activeList = getActiveBoPhanList();
    if (!activeList.some(b => b.id === state.selectedBoPhanId)) {
      state.selectedBoPhanId = 'iuh';
    }
    const filterSet = getFilteredSet(activeList);

    const content = document.getElementById('mainContent');
    content.innerHTML = `
      <div class="flex flex-col h-full min-h-0">
        <!-- Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 shrink-0">
          <div class="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            <input id="bpSearch" type="text" value="${state.search.replace(/"/g, '&quot;')}" placeholder="Tìm mã hoặc tên đơn vị..."
              class="w-full sm:w-[240px] rounded-md border border-slate-300 px-3 py-1.5 text-[13px] focus:border-[#035BA9] focus:outline-none" />
            <select id="bpCapFilter" class="rounded-md border border-slate-300 px-2.5 py-1.5 text-[13px] focus:border-[#035BA9] focus:outline-none">
              <option value="">Cấp đơn vị: Tất cả</option>
              ${state.allowMultipleCap1 ? `<option value="1" ${state.capFilter === '1' ? 'selected' : ''}>Cấp 1 – Điều hành</option>` : ''}
              <option value="2" ${state.capFilter === '2' ? 'selected' : ''}>Cấp 2 – Nghiệp vụ</option>
              <option value="3" ${state.capFilter === '3' ? 'selected' : ''}>Cấp 3 – Cơ bản</option>
            </select>
            <button id="btnExpandAll" class="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-[13px] text-slate-600 hover:bg-slate-50">Mở rộng hết</button>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <div class="inline-flex rounded-lg border border-blue-100 bg-slate-50 p-0.5">
              ${['tree', 'block', 'table'].map(m => {
                const label = m === 'tree' ? 'Xem cây' : m === 'block' ? 'Sơ đồ khối' : 'Xem lưới';
                const active = state.viewMode === m;
                return `<button data-view="${m}" class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${active ? 'bg-[#035BA9] text-white' : 'text-slate-600 hover:text-slate-900'}">${label}</button>`;
              }).join('')}
            </div>
            <button id="btnAddBoPhan" class="inline-flex items-center gap-1 rounded-md bg-[#035BA9] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#024a8a]">
              + Thêm mới
            </button>
          </div>
        </div>

        <!-- Body -->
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

    renderBoPhanBody(activeList, filterSet);
  }

  function renderBoPhanBody(activeList, filterSet) {
    const host = document.getElementById('bpViewHost');
    if (state.viewMode === 'tree') {
      host.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-12 h-full min-h-0">
          <div class="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col min-h-0 bg-white">
            <div class="flex items-center justify-between px-3 py-1.5 border-b border-slate-100 bg-slate-50 text-xs text-slate-500 shrink-0">
              <span>Cây đơn vị ${state.allowMultipleCap1 ? '(IUH · Nhiều cấp 1)' : '(Chế độ Trường đơn lẻ)'}</span>
              <span id="treeCounter" class="font-mono"></span>
            </div>
            <div id="treeList" class="flex-1 overflow-y-auto p-2 space-y-0.5"></div>
          </div>
          <div id="detailHost" class="lg:col-span-7 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]"></div>
        </div>
      `;
      renderTreeList(activeList, filterSet);
      renderBoPhanDetail();
    } else if (state.viewMode === 'block') {
      host.innerHTML = `<div id="blockHost" class="h-full overflow-auto p-5 bg-[#F8FAFC]"></div>`;
      renderBlockView(activeList);
    } else {
      host.innerHTML = `<div id="tableHost" class="h-full overflow-auto bg-white"></div>`;
      renderTableView(activeList, filterSet);
    }
  }

  function renderTreeList(activeList, filterSet) {
    const activeIds = new Set(activeList.map(b => b.id));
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
            <div data-bp="${bp.id}" class="flex items-center gap-1.5 rounded-md px-2 py-1.5 cursor-pointer text-[13px] transition-colors ${sel ? 'bg-[#EAF2FA] text-[#035BA9] font-semibold ring-1 ring-[#035BA9]/30' : 'hover:bg-slate-100 text-slate-800'}"
                 style="padding-left:${level * 18 + 8}px">
              <button data-toggle="${bp.id}" class="w-4 h-4 flex items-center justify-center rounded text-slate-400 hover:bg-slate-200 ${hasSub ? '' : 'invisible'}">${isOpen ? '▾' : '▸'}</button>
              ${capIcon(cap)}
              <span class="truncate flex-1">${bp.ten}</span>
              ${bp.isLanhDao ? '<span class="shrink-0 rounded-full border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">Ban LĐ</span>' : ''}
              <span class="shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-medium ${capBadgeClass(cap)}">C${cap}</span>
              <span class="shrink-0 text-[11px] text-slate-400 font-mono w-8 text-right">${bp.soNhanSu}</span>
            </div>
            ${hasSub && isOpen ? branch(bp.id, level + 1) : ''}
          </div>
        `;
      }).join('');
    }

    const container = document.getElementById('treeList');
    container.innerHTML = branch(null, 0) || '<div class="p-6 text-center text-xs text-slate-400">Không tìm thấy đơn vị phù hợp.</div>';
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
      <!-- Overview -->
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5">
        <div class="text-xs text-slate-500">
          ${ancestors.length ? ancestors.map(a => `<button data-jump="${a.id}" class="text-[#035BA9] hover:underline">${a.ten}</button>`).join(' / ') : 'Đơn vị gốc của hệ thống'}
        </div>
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex items-start gap-3 min-w-0">
            <div class="rounded-lg border p-2.5 ${capBadgeClass(cap)}">${capIcon(cap)}</div>
            <div class="min-w-0">
              <h2 class="text-[15px] font-bold text-slate-900 leading-snug">${bp.ten}</h2>
              <div class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                <span class="font-mono font-semibold text-[#035BA9]">${bp.ma}</span>
                <span class="text-slate-300">·</span>
                <span class="rounded-full border px-2 py-0.5 font-medium ${capBadgeClass(cap)}">${DATA.CAP_LABEL[cap]}</span>
                <span class="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-600">${loai?.ten || '-'}</span>
                <span class="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-600">Độ sâu: Tầng ${getDepth(bp.id)}</span>
                ${phapNhan ? `<span class="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 font-semibold text-blue-800">Pháp nhân: ${phapNhanLabel(phapNhan)}</span>` : ''}
                ${bp.isLanhDao ? `<span class="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">Ban lãnh đạo</span>` : ''}
                ${bp.isDaoTao ? `<span class="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">Tham gia đào tạo</span>` : ''}
              </div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-xs text-slate-500">Nhân sự</div>
            <div class="text-lg font-bold font-mono text-[#035BA9]">${bp.soNhanSu}</div>
          </div>
        </div>
        ${bp.baNote ? `
          <div class="rounded-lg border border-blue-200 bg-[#EFF6FF] px-3 py-2 text-xs text-blue-900">
            <strong>Điểm làm rõ với BA:</strong> ${bp.baNote}
          </div>
        ` : ''}
      </div>

      <!-- Thông tin chung -->
      <div class="rounded-xl border border-slate-200 bg-white p-4">
        <div class="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">Thông tin tổ chức & nơi đặt</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
          <div><span class="text-slate-500">Tên viết tắt:</span> <strong class="text-slate-800">${bp.vietTat || '-'}</strong></div>
          <div><span class="text-slate-500">Cơ sở đặt tại:</span> <strong class="text-slate-800">${resolvedDD ? resolvedDD.ten : '-'} ${!bp.idDiaDiem && resolvedDD ? '<span class="text-xs font-normal text-slate-400">(kế thừa)</span>' : ''}</strong></div>
          <div><span class="text-slate-500">Đơn vị điều hành (Cấp 1):</span> <strong class="text-slate-800">${dieuHanh ? dieuHanh.ten : '-'}</strong></div>
          <div><span class="text-slate-500">Tư cách pháp nhân:</span> <strong class="text-slate-800">${phapNhan ? phapNhanLabel(phapNhan) : (cap === 1 ? 'Không có pháp nhân riêng' : 'Thuộc pháp nhân IUH')}</strong></div>
          ${bp.soQD ? `<div><span class="text-slate-500">QĐ thành lập:</span> <strong class="text-slate-800">${bp.soQD} (${bp.ngayQD})</strong></div>` : ''}
          ${bp.website ? `<div><span class="text-slate-500">Email / Website:</span> <strong class="text-slate-800">${bp.email} · ${bp.website}</strong></div>` : ''}
        </div>
      </div>

      <!-- Lãnh đạo -->
      <div class="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
        <div class="text-xs font-semibold uppercase tracking-wide text-slate-500">Lãnh đạo đơn vị</div>
        ${banLD ? `
          <div class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Đơn vị cấp 1 này đã có <strong>${banLD.ten}</strong>. Hệ thống tự động ánh xạ lãnh đạo từ
            <button data-jump="${banLD.id}" class="underline font-semibold">${banLD.ten}</button> cho toàn bộ luồng duyệt & văn bản pháp nhân.
          </div>
        ` : bp.lanhDao?.length ? `
          <table class="w-full text-left border-collapse text-xs">
            <thead class="border-b border-slate-200 text-slate-500">
              <tr><th class="py-1.5 pr-2">Họ tên</th><th class="py-1.5 pr-2">Vai trò</th><th class="py-1.5 pr-2">Từ ngày</th><th class="py-1.5 pr-2">Số QĐ</th><th class="py-1.5">Đại diện PL</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${bp.lanhDao.map(ld => `
                <tr>
                  <td class="py-2 pr-2 font-medium text-slate-800">${ld.hoTen}</td>
                  <td class="py-2 pr-2">${ld.vaiTro}</td>
                  <td class="py-2 pr-2 font-mono">${ld.tuNgay}</td>
                  <td class="py-2 pr-2 font-mono text-slate-500">${ld.soQD || '-'}</td>
                  <td class="py-2">${ld.daiDien ? '<span class="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-800 font-medium">Có</span>' : '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : `<div class="text-xs text-slate-500">Chưa khai báo lãnh đạo trực tiếp (khi duyệt, quy trình động tự leo lên đơn vị cấp trên).</div>`}
      </div>

      <!-- Cơ sở trực thuộc (chỉ hiện ở Cấp 1) -->
      ${cap === 1 ? `
        <div class="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold uppercase tracking-wide text-slate-500">Cơ sở trực thuộc (${ownedDiaDiem.length})</span>
            <button id="btnAddDiaDiemFromDetail" class="rounded border border-[#035BA9] px-2.5 py-1 text-xs font-medium text-[#035BA9] hover:bg-[#EAF2FA]">+ Thêm cơ sở</button>
          </div>
          <div class="space-y-2">
            ${ownedDiaDiem.map(d => `
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                <div>
                  <span class="font-mono font-semibold text-[#035BA9]">${d.ma}</span> — <strong class="text-slate-800">${d.ten}</strong>
                  <div class="text-slate-500 mt-0.5">${d.diaChi}</div>
                </div>
                <span class="rounded-full border px-2 py-0.5 ${d.loai === 'TRU_SO_CHINH' ? 'border-blue-200 bg-blue-50 text-blue-800 font-medium' : 'border-slate-200 bg-white text-slate-600'}">${loaiDiaDiemLabel(d.loai)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    host.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedBoPhanId = btn.getAttribute('data-jump');
        getAncestors(state.selectedBoPhanId).forEach(a => state.expanded.add(a.id));
        renderBoPhanBody(getActiveBoPhanList(), getFilteredSet(getActiveBoPhanList()));
      });
    });

    const addDdBtn = document.getElementById('btnAddDiaDiemFromDetail');
    if (addDdBtn) {
      addDdBtn.addEventListener('click', () => openDiaDiemModal(null, bp.id));
    }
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
        <div data-jump="iuh" class="cursor-pointer rounded-xl border-2 border-[#1F3A68] bg-[#F3F6FA] px-6 py-3 text-center shadow-sm hover:shadow">
          <div class="text-xs font-semibold text-[#1F3A68]">Cấp 1 – Điều hành · Pháp nhân: Cơ sở đào tạo</div>
          <div class="text-[15px] font-bold text-slate-900 mt-0.5">${root.ten}</div>
          <div class="text-xs text-slate-500 mt-0.5">${root.soNhanSu} nhân sự · ${state.diaDiem.filter(d => d.idBoPhan === 'iuh').length} cơ sở vật lý</div>
        </div>
        <div class="w-px h-5 bg-slate-300"></div>
        <div class="grid grid-cols-1 ${childCap1.length ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4 w-full">
          <div class="${childCap1.length ? 'md:col-span-1' : 'md:col-span-2'} rounded-xl border border-[#EADFCC] bg-[#FAF6EF] p-3.5 space-y-3">
            <div class="text-xs font-bold text-[#7E5617] border-b border-[#EADFCC] pb-1.5">Khối trực thuộc TP.HCM (Tầng 2 · Cấp 2)</div>
            ${groups.map(g => `
              <div>
                <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">${g.title} (${g.items.length})</div>
                <div class="space-y-1">
                  ${g.items.map(n => `
                    <div data-jump="${n.id}" class="cursor-pointer rounded border border-[#EADFCC] bg-white px-2.5 py-1.5 text-xs hover:border-[#9A6A1F] flex items-center justify-between gap-2">
                      <span class="font-medium text-slate-800 truncate">${n.ten}</span>
                      <span class="shrink-0 text-[11px] text-[#7E5617]">${n.ma}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>

          ${childCap1.map(c1 => `
            <div class="rounded-xl border border-[#D6DEEA] bg-[#F3F6FA] p-3.5 space-y-2.5">
              <div data-jump="${c1.id}" class="cursor-pointer border-b border-[#D6DEEA] pb-2">
                <div class="text-[11px] font-semibold text-[#1F3A68]">Cấp 1 – Điều hành · Không pháp nhân riêng</div>
                <div class="text-sm font-bold text-slate-900">${c1.ten}</div>
              </div>
              <div class="space-y-1.5">
                ${activeList.filter(b => b.parentId === c1.id).map(sub => `
                  <div data-jump="${sub.id}" class="cursor-pointer rounded border border-[#D6DEEA] bg-white px-2.5 py-1.5 text-xs hover:border-[#1F3A68]">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-medium text-slate-800 truncate">${sub.ten}</span>
                      <span class="shrink-0 text-[11px] text-[#7E5617]">Tầng ${getDepth(sub.id)} · C2</span>
                    </div>
                    ${activeList.filter(leaf => leaf.parentId === sub.id).map(leaf => `
                      <div class="mt-1 pl-2 border-l-2 border-[#D9E3DC] text-[11px] text-[#4F6F5A]">↳ ${leaf.ten} (Tầng ${getDepth(leaf.id)} · C3)</div>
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
      <table class="w-full text-left border-collapse text-xs">
        <thead class="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th class="px-3 py-2.5 font-semibold">Mã</th>
            <th class="px-3 py-2.5 font-semibold">Tên đơn vị</th>
            <th class="px-3 py-2.5 font-semibold">Loại đơn vị</th>
            <th class="px-3 py-2.5 font-semibold">Cấp vai trò</th>
            <th class="px-3 py-2.5 font-semibold text-center">Độ sâu cây</th>
            <th class="px-3 py-2.5 font-semibold">Đơn vị điều hành (Cấp 1)</th>
            <th class="px-3 py-2.5 font-semibold">Cơ sở đặt tại</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          ${rows.map(bp => {
            const cap = getCap(bp);
            const dh = getDieuHanh(bp.id);
            const dd = getResolvedDiaDiem(bp);
            return `
              <tr data-jump="${bp.id}" class="cursor-pointer hover:bg-[#EAF2FA]/60">
                <td class="px-3 py-2 font-mono font-semibold text-[#035BA9]">${bp.ma}</td>
                <td class="px-3 py-2 font-medium text-slate-800">${bp.ten}</td>
                <td class="px-3 py-2 text-slate-600">${getLoai(bp.idLoai)?.ten || '-'}</td>
                <td class="px-3 py-2"><span class="rounded border px-1.5 py-0.5 font-medium ${capBadgeClass(cap)}">${DATA.CAP_LABEL[cap]}</span></td>
                <td class="px-3 py-2 text-center font-mono text-slate-600">Tầng ${getDepth(bp.id)}</td>
                <td class="px-3 py-2 text-slate-600">${dh ? dh.ten : '-'}</td>
                <td class="px-3 py-2 text-slate-500">${dd ? dd.ten : '-'}</td>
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

  // ===== RENDER: MÀN 2 — THÔNG TIN PHÁP NHÂN =====
  function renderPhapNhanScreen() {
    const hs = DATA.hoSoPhapNhan;
    document.getElementById('mainContent').innerHTML = `
      <div class="h-full overflow-y-auto p-4 space-y-4 bg-[#F8FAFC]">
        <!-- Overview card giống CoSoDaoTaoOverviewComponent (có badge chỉ đọc Loại pháp nhân từ MR !185) -->
        <div class="relative overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-[#EAF2FA] via-white to-[#DCEBFA] p-4 shadow-xs">
          <div class="flex flex-wrap items-center gap-4">
            <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#035BA9] bg-white font-bold text-[#035BA9] text-lg shadow-xs">
              IUH
            </div>
            <div class="min-w-0 flex-1 space-y-1">
              <h2 class="text-base font-bold uppercase text-slate-900">${hs.tenBoPhan}</h2>
              <div class="text-xs text-slate-500">${hs.tenTiengAnh}</div>
              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="text-slate-500">Mã đơn vị:</span>
                <strong class="font-mono text-[#035BA9]">${hs.maBoPhan}</strong>
                <span class="text-slate-300">-</span>
                <span class="text-slate-500">Viết tắt:</span>
                <strong>${hs.vietTat}</strong>
              </div>
              <div class="flex flex-wrap items-center gap-1.5 pt-1">
                <span title="Loại pháp nhân (chỉ đọc, lấy từ Loại đơn vị)" class="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                  ${hs.loaiPhapNhan} (Chỉ đọc)
                </span>
                <span class="rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#035BA9]">${hs.phanLoai}</span>
                <span class="rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#035BA9]">${hs.loaiHinhTruong}</span>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t sm:border-t-0 sm:border-l border-slate-200 pt-2 sm:pt-0 sm:pl-4">
              <div><div class="text-slate-500">Loại hình cơ sở</div><div class="font-semibold text-slate-900">${hs.loaiHinhCoSo}</div></div>
              <div><div class="text-slate-500">Cơ quan quản lý trực tiếp</div><div class="font-semibold text-slate-900">${hs.coQuanQuanLy}</div></div>
            </div>
          </div>
        </div>

        <div class="rounded-lg border border-blue-200 bg-[#EFF6FF] px-3.5 py-2 text-xs text-blue-900">
          <strong>Lưu ý cho BA:</strong> Toàn bộ IUH chỉ có đúng <strong>1 hồ sơ pháp nhân</strong> tại nút gốc. Phân hiệu Quảng Ngãi và Cơ sở Thanh Hóa là đơn vị Cấp 1 nhưng không có tư cách pháp nhân riêng nên không bị bắt khai báo MST / giấy phép thành lập tại đây.
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
            <div class="text-xs font-semibold uppercase tracking-wide text-slate-500">Thành lập & Liên hệ</div>
            <div class="grid grid-cols-2 gap-3 text-xs">
              <div><span class="text-slate-500 block">Số QĐ thành lập</span><strong>${hs.soQDThanhLap}</strong></div>
              <div><span class="text-slate-500 block">Ngày ký QĐ</span><strong>${hs.ngayKyQDThanhLap}</strong></div>
              <div><span class="text-slate-500 block">Điện thoại</span><strong>${hs.dienThoai}</strong></div>
              <div><span class="text-slate-500 block">Email</span><strong>${hs.email}</strong></div>
              <div class="col-span-2"><span class="text-slate-500 block">Địa chỉ trụ sở chính</span><strong>${hs.diaChi}</strong></div>
            </div>
          </div>

          <div class="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
            <div class="text-xs font-semibold uppercase tracking-wide text-slate-500">Tài chính & Tài khoản ngân hàng (1-N)</div>
            <div class="text-xs"><span class="text-slate-500">Mã số thuế:</span> <strong class="font-mono">${hs.maSoThue}</strong></div>
            <div class="space-y-1.5">
              ${hs.taiKhoanNganHang.map(tk => `
                <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                  <div class="font-semibold text-slate-800">${tk.nganHang}</div>
                  <div class="font-mono text-[#035BA9]">${tk.soTK} <span class="text-slate-500 font-sans">— ${tk.tenTK}</span></div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
          <div class="text-xs font-semibold uppercase tracking-wide text-slate-500">Lịch sử đổi tên trường</div>
          <table class="w-full text-left border-collapse text-xs">
            <thead class="border-b border-slate-200 text-slate-500">
              <tr><th class="py-1.5 pr-3">Tên cũ</th><th class="py-1.5 pr-3">Tên tiếng Anh cũ</th><th class="py-1.5 pr-3">Số quyết định</th><th class="py-1.5">Ngày ký</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${hs.lichSuDoiTen.map(r => `
                <tr><td class="py-2 pr-3 font-medium">${r.tenCu}</td><td class="py-2 pr-3 text-slate-500">${r.tenTiengAnhCu || '-'}</td><td class="py-2 pr-3 font-mono">${r.soQD}</td><td class="py-2 font-mono">${r.ngayKy}</td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ===== RENDER: MÀN 3 — CƠ SỞ (CCTC_DiaDiem) =====
  function renderDiaDiemScreen() {
    const rows = state.allowMultipleCap1 ? state.diaDiem : state.diaDiem.filter(d => d.idBoPhan === 'iuh');
    document.getElementById('mainContent').innerHTML = `
      <div class="flex flex-col h-full min-h-0">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 shrink-0">
          <div class="text-xs text-slate-600">
            Màn <strong>Cơ sở</strong> đã mở lại <strong>Thêm / Sửa / Xóa</strong> trực tiếp (MR !185). Riêng dòng <strong>Trụ sở chính</strong> chỉ cho Sửa địa chỉ/mã, không cho Xóa.
          </div>
          <button id="btnAddDiaDiem" class="rounded-md bg-[#035BA9] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#024a8a]">+ Thêm cơ sở</button>
        </div>
        <div class="flex-1 overflow-auto bg-white">
          <table class="w-full text-left border-collapse text-xs">
            <thead class="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th class="px-3 py-2.5 font-semibold w-28">Thao tác</th>
                <th class="px-3 py-2.5 font-semibold">Mã cơ sở</th>
                <th class="px-3 py-2.5 font-semibold">Tên cơ sở</th>
                ${state.allowMultipleCap1 ? '<th class="px-3 py-2.5 font-semibold">Đơn vị sở hữu</th>' : ''}
                <th class="px-3 py-2.5 font-semibold">Loại cơ sở</th>
                <th class="px-3 py-2.5 font-semibold">Tỉnh / Thành</th>
                <th class="px-3 py-2.5 font-semibold">Địa chỉ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rows.map(d => {
                const isTSC = d.loai === 'TRU_SO_CHINH';
                return `
                  <tr class="hover:bg-slate-50">
                    <td class="px-3 py-2 space-x-2">
                      <button data-edit-dd="${d.id}" class="text-[#035BA9] hover:underline font-medium">Sửa</button>
                      ${isTSC ? '<span class="text-slate-300" title="Trụ sở chính không được xóa">Xóa</span>' : `<button data-del-dd="${d.id}" class="text-red-600 hover:underline font-medium">Xóa</button>`}
                    </td>
                    <td class="px-3 py-2 font-mono font-semibold text-[#035BA9]">${d.ma}</td>
                    <td class="px-3 py-2 font-medium text-slate-800">${d.ten}</td>
                    ${state.allowMultipleCap1 ? `<td class="px-3 py-2 text-slate-600">${getBoPhan(d.idBoPhan)?.ten || '-'}</td>` : ''}
                    <td class="px-3 py-2"><span class="rounded-full border px-2 py-0.5 ${isTSC ? 'border-blue-200 bg-blue-50 text-blue-800 font-medium' : 'border-slate-200 bg-slate-50 text-slate-600'}">${loaiDiaDiemLabel(d.loai)}</span></td>
                    <td class="px-3 py-2 text-slate-600">${d.tinhThanh || '-'}</td>
                    <td class="px-3 py-2 text-slate-500">${d.diaChi || '-'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btnAddDiaDiem').addEventListener('click', () => openDiaDiemModal(null, 'iuh'));
    document.querySelectorAll('[data-edit-dd]').forEach(btn => {
      btn.addEventListener('click', () => openDiaDiemModal(getDiaDiem(btn.getAttribute('data-edit-dd'))));
    });
    document.querySelectorAll('[data-del-dd]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-dd');
        state.diaDiem = state.diaDiem.filter(d => d.id !== id);
        toast('Đã xóa cơ sở khỏi bản demo.');
        renderDiaDiemScreen();
      });
    });
  }

  // ===== RENDER: MÀN 4 — LOẠI ĐƠN VỊ (CCTC_LoaiBoPhan) =====
  function renderLoaiBoPhanScreen() {
    document.getElementById('mainContent').innerHTML = `
      <div class="flex flex-col h-full min-h-0">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 shrink-0">
          <div class="text-xs text-slate-600">
            ${state.allowMultipleCap1
              ? 'Đang <strong>BẬT</strong> chế độ Nhiều đơn vị cấp 1: hiển thị cột <strong>Loại pháp nhân</strong> và cho phép chọn Cấp 1 khi tạo mới.'
              : 'Đang <strong>TẮT</strong> chế độ Nhiều đơn vị cấp 1 (Trường đơn lẻ): <strong>ẩn cột Loại pháp nhân</strong> và ẩn Cấp 1 khi tạo mới (MR !185).'}
          </div>
          <button id="btnAddLoai" class="rounded-md bg-[#035BA9] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#024a8a]">+ Thêm loại đơn vị</button>
        </div>
        <div class="flex-1 overflow-auto bg-white">
          <table class="w-full text-left border-collapse text-xs">
            <thead class="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th class="px-3 py-2.5 font-semibold w-20">Thao tác</th>
                <th class="px-3 py-2.5 font-semibold">Mã loại</th>
                <th class="px-3 py-2.5 font-semibold">Tên loại đơn vị</th>
                <th class="px-3 py-2.5 font-semibold">Cấp đơn vị</th>
                ${state.allowMultipleCap1 ? '<th class="px-3 py-2.5 font-semibold">Loại pháp nhân</th>' : ''}
                <th class="px-3 py-2.5 font-semibold">Ghi chú áp dụng tại IUH</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${state.loaiBoPhan.map(l => `
                <tr class="hover:bg-slate-50">
                  <td class="px-3 py-2"><button data-edit-loai="${l.id}" class="text-[#035BA9] hover:underline font-medium">Sửa</button></td>
                  <td class="px-3 py-2 font-mono font-semibold text-[#035BA9]">${l.ma}</td>
                  <td class="px-3 py-2 font-medium text-slate-800">${l.ten}</td>
                  <td class="px-3 py-2"><span class="rounded border px-1.5 py-0.5 font-medium ${capBadgeClass(l.cap)}">${DATA.CAP_LABEL[l.cap]}</span></td>
                  ${state.allowMultipleCap1 ? `<td class="px-3 py-2">${l.loaiPhapNhan ? `<span class="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-blue-800 font-medium">${phapNhanLabel(l.loaiPhapNhan)}</span>` : '<span class="text-slate-400">-</span>'}</td>` : ''}
                  <td class="px-3 py-2 text-slate-500">${l.note || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btnAddLoai').addEventListener('click', () => openLoaiModal(null));
    document.querySelectorAll('[data-edit-loai]').forEach(btn => {
      btn.addEventListener('click', () => openLoaiModal(getLoai(btn.getAttribute('data-edit-loai'))));
    });
  }

  // ===== RENDER: MÀN 5 — ĐỐI CHIẾU 108 DÒNG LEGACY IUH =====
  function renderAuditScreen() {
    const badgeMap = {
      danger: 'border-red-200 bg-red-50 text-red-700',
      warn: 'border-amber-200 bg-amber-50 text-amber-800',
      info: 'border-blue-200 bg-blue-50 text-blue-800',
      ok: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    };
    document.getElementById('mainContent').innerHTML = `
      <div class="h-full overflow-y-auto p-4 space-y-4 bg-[#F8FAFC]">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="rounded-xl border border-slate-200 bg-white p-3.5"><div class="text-xs text-slate-500">Tổng dòng file Excel IUH</div><div class="text-2xl font-bold font-mono text-[#035BA9]">108</div></div>
          <div class="rounded-xl border border-slate-200 bg-white p-3.5"><div class="text-xs text-slate-500">Đơn vị cũ (DM_DonVi)</div><div class="text-2xl font-bold font-mono text-slate-800">6</div></div>
          <div class="rounded-xl border border-slate-200 bg-white p-3.5"><div class="text-xs text-slate-500">Cấp 1 có bộ máy riêng</div><div class="text-2xl font-bold font-mono text-[#1F3A68]">3</div></div>
          <div class="rounded-xl border border-slate-200 bg-white p-3.5"><div class="text-xs text-slate-500">Dòng cần làm sạch / xác nhận</div><div class="text-2xl font-bold font-mono text-amber-600">48</div></div>
        </div>

        <div class="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div class="px-4 py-2.5 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
            Phân loại làm sạch từ 108 dòng Danh-sach-phong-ban.xlsx trước khi chuyển đổi
          </div>
          <table class="w-full text-left border-collapse text-xs">
            <thead class="border-b border-slate-200 text-slate-500">
              <tr><th class="px-4 py-2.5">Nhóm vấn đề</th><th class="px-4 py-2.5 text-center">Số dòng</th><th class="px-4 py-2.5">Ví dụ thực tế trong file IUH</th><th class="px-4 py-2.5">Hướng xử lý trên CCTC mới</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${DATA.legacyAudit.map(a => `
                <tr>
                  <td class="px-4 py-2.5"><span class="rounded-full border px-2.5 py-0.5 font-medium ${badgeMap[a.status]}">${a.nhom}</span></td>
                  <td class="px-4 py-2.5 text-center font-mono font-bold">${a.soDong}</td>
                  <td class="px-4 py-2.5 text-slate-600">${a.viDu}</td>
                  <td class="px-4 py-2.5 text-slate-800 font-medium">${a.xuLy}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ===== MODALS (TƯƠNG TÁC THẬT CHO BA THỬ NGHIỆM) =====
  function showModal(title, bodyHtml, onSave) {
    const backdrop = document.getElementById('modalBackdrop');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;
    backdrop.classList.remove('hidden');

    const close = () => backdrop.classList.add('hidden');
    document.getElementById('modalClose').onclick = close;
    document.getElementById('modalCancel').onclick = close;
    document.getElementById('modalSave').onclick = () => {
      if (onSave() !== false) close();
    };
  }

  function openAddBoPhanModal() {
    const allowedLoai = state.loaiBoPhan.filter(l => state.allowMultipleCap1 || l.cap !== 1);
    const body = `
      <div class="space-y-3 text-xs">
        <div>
          <label class="block font-medium text-slate-700 mb-1">1. Chọn Loại đơn vị *</label>
          <select id="mBpLoai" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5">
            ${allowedLoai.map(l => `<option value="${l.id}">${l.ten} (${DATA.CAP_LABEL[l.cap]})</option>`).join('')}
          </select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Mã đơn vị *</label>
            <input id="mBpMa" type="text" placeholder="VD: KCNTT-2" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Tên đơn vị *</label>
            <input id="mBpTen" type="text" placeholder="VD: Khoa Trí tuệ nhân tạo" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5" />
          </div>
        </div>
        <div id="mBpParentWrap">
          <label class="block font-medium text-slate-700 mb-1">2. Trực thuộc đơn vị *</label>
          <select id="mBpParent" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5"></select>
        </div>
        <div id="mBpDiaDiemWrap">
          <label class="block font-medium text-slate-700 mb-1">3. Cơ sở đặt tại</label>
          <select id="mBpDiaDiem" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5">
            ${state.diaDiem.map(d => `<option value="${d.id}">${d.ten}</option>`).join('')}
          </select>
        </div>
        <div id="mBpHint" class="rounded-md bg-slate-50 border border-slate-200 px-3 py-2 text-slate-600"></div>
      </div>
    `;

    showModal('Thêm mới đơn vị (FormBoPhanComponent)', body, () => {
      const idLoai = document.getElementById('mBpLoai').value;
      const ma = document.getElementById('mBpMa').value.trim();
      const ten = document.getElementById('mBpTen').value.trim();
      const parentId = document.getElementById('mBpParent').value || 'iuh';
      const cap = getLoai(idLoai).cap;
      if (!ma || !ten) { toast('Vui lòng nhập Mã và Tên đơn vị.'); return false; }
      const id = 'bp-' + Date.now();
      state.boPhan.push({
        id, parentId, ma, ten, vietTat: ma, idLoai,
        idDiaDiem: cap === 3 ? null : document.getElementById('mBpDiaDiem').value,
        soNhanSu: 0, isLanhDao: false, isDaoTao: cap === 3, lanhDao: [],
      });
      state.selectedBoPhanId = id;
      getAncestors(id).forEach(a => state.expanded.add(a.id));
      toast(`Đã thêm "${ten}" vào cây CCTC (demo).`);
      renderBoPhanScreen();
    });

    const syncByLoai = () => {
      const loai = getLoai(document.getElementById('mBpLoai').value);
      const cap = loai.cap;
      const activeList = getActiveBoPhanList();
      const validParents = activeList.filter(b => {
        const pCap = getCap(b);
        if (cap === 1) return pCap === 1;
        if (cap === 2) return pCap === 1 || pCap === 2;
        return pCap === 2; // Cấp 3 bắt buộc thuộc Cấp 2!
      });
      document.getElementById('mBpParent').innerHTML = validParents.map(p => `<option value="${p.id}">${p.ten} (Cấp ${getCap(p)})</option>`).join('');
      document.getElementById('mBpDiaDiemWrap').classList.toggle('hidden', cap === 3);
      document.getElementById('mBpHint').textContent =
        cap === 3
          ? 'Cấp 3 (Tổ bộ môn) bắt buộc thuộc một đơn vị Cấp 2 và tự kế thừa Cơ sở từ Khoa/Phòng cha.'
          : cap === 1
            ? 'Tạo đơn vị Cấp 1 sẽ tự động sinh địa điểm Trụ sở chính tương ứng.'
            : 'Cấp 2 có thể trực thuộc Trường/Phân hiệu (Cấp 1) hoặc lồng dưới một đơn vị Cấp 2 khác.';
    };
    document.getElementById('mBpLoai').addEventListener('change', syncByLoai);
    syncByLoai();
  }

  function openDiaDiemModal(existing, defaultOwnerId) {
    const isTSC = existing?.loai === 'TRU_SO_CHINH';
    const loaiOpts = DATA.LOAI_DIA_DIEM_OPTIONS.filter(o => existing ? true : o.value !== 'TRU_SO_CHINH');
    const body = `
      <div class="space-y-3 text-xs">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Mã cơ sở *</label>
            <input id="mDdMa" type="text" value="${existing?.ma || ''}" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Loại cơ sở *</label>
            <select id="mDdLoai" ${isTSC ? 'disabled' : ''} class="w-full rounded-md border border-slate-300 px-2.5 py-1.5 disabled:bg-slate-100">
              ${loaiOpts.map(o => `<option value="${o.value}" ${existing?.loai === o.value ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block font-medium text-slate-700 mb-1">Tên cơ sở ${isTSC ? '(khóa — tự đồng bộ theo đơn vị sở hữu)' : '*'}</label>
          <input id="mDdTen" type="text" value="${existing?.ten || ''}" ${isTSC ? 'disabled' : ''} class="w-full rounded-md border border-slate-300 px-2.5 py-1.5 disabled:bg-slate-100" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Tỉnh / Thành phố</label>
            <input id="mDdTinh" type="text" value="${existing?.tinhThanh || 'TP. Hồ Chí Minh'}" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5" />
          </div>
          <div>
            <label class="block font-medium text-slate-700 mb-1">Địa chỉ</label>
            <input id="mDdDiaChi" type="text" value="${existing?.diaChi || ''}" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5" />
          </div>
        </div>
      </div>
    `;
    showModal(existing ? `Cập nhật cơ sở: ${existing.ma}` : 'Thêm mới cơ sở', body, () => {
      const ma = document.getElementById('mDdMa').value.trim();
      const ten = document.getElementById('mDdTen').value.trim();
      const loai = document.getElementById('mDdLoai').value;
      const tinhThanh = document.getElementById('mDdTinh').value.trim();
      const diaChi = document.getElementById('mDdDiaChi').value.trim();
      if (!ma || !ten) { toast('Vui lòng nhập Mã và Tên cơ sở.'); return false; }
      if (existing) {
        existing.ma = ma; existing.ten = ten; existing.tinhThanh = tinhThanh; existing.diaChi = diaChi;
        toast('Đã cập nhật cơ sở.');
      } else {
        state.diaDiem.push({ id: 'dd-' + Date.now(), ma, ten, loai, idBoPhan: defaultOwnerId || 'iuh', tinhThanh, diaChi, soThuTu: state.diaDiem.length + 1, hienThi: true });
        toast('Đã thêm cơ sở mới.');
      }
      renderActiveMenu();
    });
  }

  function openLoaiModal(existing) {
    const isSuaCap1 = existing?.cap === 1;
    const capOpts = [1, 2, 3].filter(c => state.allowMultipleCap1 || isSuaCap1 || c !== 1);
    const body = `
      <div class="space-y-3 text-xs">
        <div class="grid grid-cols-2 gap-3">
          <div><label class="block font-medium text-slate-700 mb-1">Mã loại *</label><input id="mLMa" type="text" value="${existing?.ma || ''}" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5" /></div>
          <div><label class="block font-medium text-slate-700 mb-1">Tên loại đơn vị *</label><input id="mLTen" type="text" value="${existing?.ten || ''}" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5" /></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-medium text-slate-700 mb-1">Cấp đơn vị *</label>
            <select id="mLCap" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5">
              ${capOpts.map(c => `<option value="${c}" ${existing?.cap === c ? 'selected' : ''}>${DATA.CAP_LABEL[c]}</option>`).join('')}
            </select>
          </div>
          <div id="mLPNWrap">
            <label class="block font-medium text-slate-700 mb-1">Loại pháp nhân</label>
            <select id="mLPN" class="w-full rounded-md border border-slate-300 px-2.5 py-1.5">
              ${DATA.LOAI_PHAP_NHAN_OPTIONS.map(o => `<option value="${o.value}" ${(existing?.loaiPhapNhan || '') === o.value ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="rounded-md bg-slate-50 border border-slate-200 px-3 py-2 text-slate-600">
          ${state.allowMultipleCap1 ? 'Chế độ nhiều cấp 1: ô Loại pháp nhân hiện khi chọn Cấp 1.' : 'Chế độ trường đơn lẻ (MR !185): ẩn Cấp 1 khi tạo mới và ẩn ô Loại pháp nhân; khi sửa loại Cấp 1 hiện có vẫn giữ nguyên Loại pháp nhân gốc.'}
        </div>
      </div>
    `;
    showModal(existing ? `Cập nhật loại: ${existing.ma}` : 'Thêm mới loại đơn vị', body, () => {
      const ma = document.getElementById('mLMa').value.trim();
      const ten = document.getElementById('mLTen').value.trim();
      const cap = Number(document.getElementById('mLCap').value);
      const loaiPhapNhan = cap === 1 ? (state.allowMultipleCap1 ? document.getElementById('mLPN').value : (existing?.loaiPhapNhan || '')) : '';
      if (!ma || !ten) { toast('Vui lòng nhập Mã và Tên loại.'); return false; }
      if (existing) {
        existing.ma = ma; existing.ten = ten; existing.cap = cap; existing.loaiPhapNhan = loaiPhapNhan;
        toast('Đã cập nhật loại đơn vị.');
      } else {
        state.loaiBoPhan.push({ id: 'l-' + Date.now(), ma, ten, vietTat: ma, cap, loaiPhapNhan, soThuTu: state.loaiBoPhan.length + 1, hienThi: true, note: 'Thêm trong phiên demo' });
        toast('Đã thêm loại đơn vị mới.');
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

  // ===== NAVIGATION & TOPBAR SWITCH =====
  function renderActiveMenu() {
    document.querySelectorAll('[data-menu]').forEach(btn => {
      const active = btn.getAttribute('data-menu') === state.activeMenu;
      btn.className = active
        ? 'w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-semibold bg-[#EAF2FA] text-[#035BA9]'
        : 'w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-slate-600 hover:bg-slate-100';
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
    document.getElementById('modeLabel').textContent = state.allowMultipleCap1
      ? 'IUH (Nhiều cấp 1)'
      : 'Trường đơn lẻ (1 gốc)';
    if (!state.allowMultipleCap1 && state.capFilter === '1') state.capFilter = '';
    toast(state.allowMultipleCap1 ? 'Đã BẬT chế độ Nhiều đơn vị cấp 1 (IUH).' : 'Đã TẮT chế độ Nhiều đơn vị cấp 1 (Trường đơn lẻ).');
    renderActiveMenu();
  });

  renderActiveMenu();
})();
