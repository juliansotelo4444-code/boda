import React, { useState, useRef, useEffect } from 'react';
import {
  MousePointer2,
  Pencil,
  Minus,
  Square,
  Circle,
  Eraser,
  Undo2,
  Trash2,
  RotateCcw,
  Plus,
  Compass,
  Edit2,
  QrCode,
  Copy,
  RotateCw,
  Layers
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { useToast } from '../context/ToastContext';
import { getGuestHeadcount } from '../utils/weddingMeta';

const PAINT_COLORS = [
  { hex: '#5B1322', name: 'Borgoña' },
  { hex: '#B86B58', name: 'Terracota' },
  { hex: '#4B5563', name: 'Pared Gris' },
  { hex: '#15803D', name: 'Jardín' },
  { hex: '#1D4ED8', name: 'Azul' },
  { hex: '#C49A6C', name: 'Arena' },
  { hex: '#1F2937', name: 'Carbón' },
];

const STROKE_WIDTHS = [
  { value: 2, label: 'Fino' },
  { value: 4, label: 'Medio' },
  { value: 8, label: 'Pared' },
];

const SECTION_PRESETS = [
  { type: 'dj', label: 'CABINA DJ', icon: '🎧', width: 210, height: 46, color: '#440C18', borderColor: '#B86B58', textColor: '#FAF5EE', dashed: false },
  { type: 'dancefloor', label: 'PISTA DE BAILE', sublabel: 'A bailar', icon: '✨', width: 220, height: 160, color: '#FFFFFF', borderColor: '#B86B58', textColor: '#5B1322', dashed: true },
  { type: 'bar', label: 'BARRA DE TRAGOS', icon: '🥂', width: 170, height: 48, color: '#FAF5EE', borderColor: '#B86B58', textColor: '#5B1322', dashed: false },
  { type: 'candy', label: 'MESA DULCE', icon: '🍰', width: 155, height: 48, color: '#FAF5EE', borderColor: '#B86B58', textColor: '#5B1322', dashed: false },
  { type: 'photo', label: 'PHOTOBOOTH', icon: '📸', width: 150, height: 64, color: '#FDF2F4', borderColor: '#8E263D', textColor: '#5B1322', dashed: true },
  { type: 'lounge', label: 'LIVING / LOUNGE', icon: '🛋️', width: 170, height: 84, color: '#F5EFE6', borderColor: '#9E5645', textColor: '#440C18', dashed: false },
  { type: 'stage', label: 'ESCENARIO / BANDA', icon: '🎤', width: 220, height: 64, color: '#5B1322', borderColor: '#B86B58', textColor: '#FAF5EE', dashed: false },
  { type: 'garden', label: 'JARDÍN / PATIO', icon: '🌿', width: 185, height: 110, color: '#ECFDF5', borderColor: '#15803D', textColor: '#166534', dashed: true },
  { type: 'entrance', label: 'INGRESO / PUERTA', icon: '🚪', width: 170, height: 40, color: '#FFFFFF', borderColor: '#B86B58', textColor: '#5E464A', dashed: false },
  { type: 'restroom', label: 'BAÑOS', icon: '🚻', width: 115, height: 44, color: '#F3F4F6', borderColor: '#6B7280', textColor: '#374151', dashed: false },
  { type: 'custom', label: 'SECCIÓN LIBRE', icon: '📍', width: 155, height: 64, color: '#FFFFFF', borderColor: '#5B1322', textColor: '#5B1322', dashed: false },
];

const ELEMENT_THEMES = [
  { name: 'Borgoña', color: '#440C18', borderColor: '#B86B58', textColor: '#FAF5EE' },
  { name: 'Marfil', color: '#FAF5EE', borderColor: '#B86B58', textColor: '#5B1322' },
  { name: 'Blanco', color: '#FFFFFF', borderColor: '#B86B58', textColor: '#5B1322' },
  { name: 'Rosa Suave', color: '#FDF2F4', borderColor: '#8E263D', textColor: '#5B1322' },
  { name: 'Jardín', color: '#ECFDF5', borderColor: '#15803D', textColor: '#166534' },
  { name: 'Azul', color: '#EFF6FF', borderColor: '#1D4ED8', textColor: '#1E3A8A' },
  { name: 'Gris Plano', color: '#F3F4F6', borderColor: '#6B7280', textColor: '#374151' },
];

const ICON_OPTIONS = ['🎧', '✨', '🥂', '🍰', '📸', '🛋️', '🎤', '🌿', '🚪', '🚻', '💐', '🍽️', '🎂', '📍'];

const getTableNodeDimensions = (shape) => {
  if (shape === 'presidential') return { w: 176, h: 82 };
  if (shape === 'rectangular') return { w: 146, h: 86 };
  if (shape === 'square') return { w: 102, h: 102 };
  return { w: 108, h: 108 };
};

const getChairDotStyle = (idx, total, shape) => {
  const count = Math.max(1, total);
  if (shape === 'presidential' || shape === 'rectangular') {
    const topCount = Math.ceil(count / 2);
    const bottomCount = count - topCount;
    if (idx < topCount) {
      const pct = ((idx + 1) / (topCount + 1)) * 100;
      return { left: `${pct}%`, top: '-7px', transform: 'translateX(-50%)' };
    }
    const bIdx = idx - topCount;
    const pct = ((bIdx + 1) / (Math.max(1, bottomCount) + 1)) * 100;
    return { left: `${pct}%`, bottom: '-7px', transform: 'translateX(-50%)' };
  }
  const angle = (idx / count) * 2 * Math.PI - Math.PI / 2;
  const radiusPct = 56;
  const leftPct = 50 + radiusPct * Math.cos(angle);
  const topPct = 50 + radiusPct * Math.sin(angle);
  return {
    left: `${leftPct.toFixed(1)}%`,
    top: `${topPct.toFixed(1)}%`,
    transform: 'translate(-50%, -50%)',
  };
};

const renderStrokeSvg = (stroke, isEraserMode, onErase) => {
  const commonProps = {
    stroke: stroke.color || '#5B1322',
    strokeWidth: stroke.width || 4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    style: isEraserMode ? { cursor: 'pointer', pointerEvents: 'stroke' } : { pointerEvents: 'none' },
    onPointerDown: isEraserMode
      ? (e) => {
          e.stopPropagation();
          onErase(stroke.id);
        }
      : undefined,
    onPointerEnter: isEraserMode
      ? (e) => {
          if (e.buttons === 1) {
            onErase(stroke.id);
          }
        }
      : undefined,
  };

  if (stroke.tool === 'pen') {
    const pts = (stroke.points || []).map((p) => `${p.x},${p.y}`).join(' ');
    if (!pts) return null;
    return (
      <polyline
        key={stroke.id}
        points={pts}
        fill="none"
        {...commonProps}
      />
    );
  }

  if (stroke.tool === 'line') {
    return (
      <line
        key={stroke.id}
        x1={stroke.x1}
        y1={stroke.y1}
        x2={stroke.x2}
        y2={stroke.y2}
        {...commonProps}
      />
    );
  }

  if (stroke.tool === 'rect') {
    const x = Math.min(stroke.x1, stroke.x2);
    const y = Math.min(stroke.y1, stroke.y2);
    const w = Math.abs(stroke.x2 - stroke.x1);
    const h = Math.abs(stroke.y2 - stroke.y1);
    return (
      <rect
        key={stroke.id}
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        fill={stroke.color || '#5B1322'}
        fillOpacity={0.08}
        {...commonProps}
        style={isEraserMode ? { cursor: 'pointer', pointerEvents: 'all' } : { pointerEvents: 'none' }}
      />
    );
  }

  if (stroke.tool === 'circle') {
    const cx = (stroke.x1 + stroke.x2) / 2;
    const cy = (stroke.y1 + stroke.y2) / 2;
    const rx = Math.abs(stroke.x2 - stroke.x1) / 2;
    const ry = Math.abs(stroke.y2 - stroke.y1) / 2;
    return (
      <ellipse
        key={stroke.id}
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={stroke.color || '#5B1322'}
        fillOpacity={0.08}
        {...commonProps}
        style={isEraserMode ? { cursor: 'pointer', pointerEvents: 'all' } : { pointerEvents: 'none' }}
      />
    );
  }

  return null;
};

export const SalonFloorplanEditor = ({
  tablesList,
  guestsList,
  unassignedGuests,
  tableOccupancyMap,
  totalSeatedPeople,
  totalCapacitySalon,
  initialSelectedTableId = null,
  venueLabel = '',
  brideName = 'Yanet',
  groomName = 'Julián',
  onAssignGuest,
  onOpenCreateTableModal,
  onOpenEditTableModal,
  onOpenEditGuestModal,
  onOpenQrGuest,
  onTableCapacityChange,
  tableCapacityError,
}) => {
  const {
    data,
    updateTablePosition,
    updateTable,
    deleteTable,
    autoArrangeTables,
    addSalonElement,
    updateSalonElement,
    deleteSalonElement,
    addSalonStroke,
    removeSalonStroke,
    undoSalonStroke,
    clearSalonStrokes,
    resetSalonLayout,
    updateSalonCanvasWidth,
    updateSalonCanvasHeight,
  } = useWedding();
  const toast = useToast();

  const salonElements = data.salonLayout?.elements || [];
  const salonStrokes = data.salonLayout?.strokes || [];
  const salonWidth = Number(data.salonLayout?.canvasWidth) >= 750
    ? Number(data.salonLayout.canvasWidth)
    : 1300;
  const salonHeight = Number(data.salonLayout?.canvasHeight) >= 650
    ? Number(data.salonLayout.canvasHeight)
    : 1050;

  // Herramientas Paint: 'select' | 'pen' | 'line' | 'rect' | 'circle' | 'eraser'
  const [activeTool, setActiveTool] = useState('select');
  const [paintColor, setPaintColor] = useState('#5B1322');
  const [strokeWidth, setStrokeWidth] = useState(4);

  // Elemento o Mesa seleccionada: { kind: 'table' | 'element', id: string } | null
  const [selection, setSelection] = useState(() =>
    initialSelectedTableId
      ? { kind: 'table', id: initialSelectedTableId }
      : tablesList[0]?.id
        ? { kind: 'table', id: tablesList[0].id }
        : salonElements[0]?.id
          ? { kind: 'element', id: salonElements[0].id }
          : null
  );

  const canvasRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: salonWidth, height: salonHeight });

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCanvasSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
      }
    };
    updateSize();
    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateSize);
      observer.observe(el);
    } else {
      window.addEventListener('resize', updateSize);
    }
    return () => {
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', updateSize);
    };
  }, [salonWidth, salonHeight]);

  // Estado de arrastre / redimensionado / dibujo en curso
  const [dragState, setDragState] = useState(null);
  // dragState: { mode: 'move-table' | 'move-element' | 'resize-element', id, offsetX, offsetY, startW, startH, startClientX, startClientY }
  const [draftStroke, setDraftStroke] = useState(null);
  const [confirmClearStrokes, setConfirmClearStrokes] = useState(false);

  const getSafeTableCoords = (table, idx) => {
    const { w, h } = getTableNodeDimensions(table.shape);
    const defaultX = table.shape === 'presidential'
      ? Math.round((canvasSize.width - w) / 2)
      : 44 + ((idx % 3) * Math.max(120, Math.round((canvasSize.width - w - 88) / 2)));
    const defaultY = table.shape === 'presidential'
      ? 72
      : 160 + Math.floor(idx / 3) * 145;
    const rawX = Number.isFinite(Number(table.x)) ? Number(table.x) : defaultX;
    const rawY = Number.isFinite(Number(table.y)) ? Number(table.y) : defaultY;
    return {
      x: Math.max(12, Math.min(Math.max(12, canvasSize.width - w - 12), rawX)),
      y: Math.max(12, Math.min(Math.max(12, canvasSize.height - h - 12), rawY)),
    };
  };

  const getSafeElementCoords = (el) => {
    const w = Math.max(70, Number(el.width) || 160);
    const h = Math.max(32, Number(el.height) || 48);
    return {
      x: Math.max(8, Math.min(Math.max(8, canvasSize.width - w - 8), Number(el.x) || 20)),
      y: Math.max(8, Math.min(Math.max(8, canvasSize.height - h - 8), Number(el.y) || 20)),
      w,
      h,
    };
  };

  const getCanvasPoint = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
    return {
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top),
    };
  };

  // --- EVENTOS DEL CANVAS (DIBUJO PAINT + ARRASTRE + REDIMENSIONADO) ---
  const handleCanvasPointerDown = (e) => {
    if (activeTool === 'select') {
      // Clic en fondo vacío no borra nada, solo deja de arrastrar
      return;
    }
    if (activeTool === 'eraser') {
      return;
    }

    // Iniciar trazo estilo Paint
    const pt = getCanvasPoint(e);
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore pointer capture error
      }
    }

    if (activeTool === 'pen') {
      setDraftStroke({
        id: `draft_${Date.now()}`,
        tool: 'pen',
        color: paintColor,
        width: strokeWidth,
        points: [pt],
      });
    } else {
      setDraftStroke({
        id: `draft_${Date.now()}`,
        tool: activeTool, // 'line' | 'rect' | 'circle'
        color: paintColor,
        width: strokeWidth,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y,
      });
    }
  };

  const handleCanvasPointerMove = (e) => {
    // 1. Dibujo Paint activo
    if (draftStroke) {
      const pt = getCanvasPoint(e);
      if (draftStroke.tool === 'pen') {
        const last = draftStroke.points[draftStroke.points.length - 1];
        if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 3) {
          setDraftStroke((prev) => (prev ? { ...prev, points: [...prev.points, pt] } : null));
        }
      } else {
        setDraftStroke((prev) => (prev ? { ...prev, x2: pt.x, y2: pt.y } : null));
      }
      return;
    }

    // 2. Arrastre / Redimensionado de mesas o secciones
    if (!dragState || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();

    if (dragState.mode === 'move-table') {
      const table = tablesList.find((t) => t.id === dragState.id);
      const { w, h } = getTableNodeDimensions(table?.shape);
      const nx = Math.max(12, Math.min(Math.max(12, rect.width - w - 12), e.clientX - rect.left - dragState.offsetX));
      const ny = Math.max(12, Math.min(Math.max(12, rect.height - h - 12), e.clientY - rect.top - dragState.offsetY));
      updateTablePosition(dragState.id, Math.round(nx), Math.round(ny));
    } else if (dragState.mode === 'move-element') {
      const el = salonElements.find((item) => item.id === dragState.id);
      const w = Number(el?.width) || 160;
      const h = Number(el?.height) || 48;
      const nx = Math.max(8, Math.min(Math.max(8, rect.width - w - 8), e.clientX - rect.left - dragState.offsetX));
      const ny = Math.max(8, Math.min(Math.max(8, rect.height - h - 8), e.clientY - rect.top - dragState.offsetY));
      updateSalonElement(dragState.id, { x: Math.round(nx), y: Math.round(ny) });
    } else if (dragState.mode === 'resize-element') {
      const dx = e.clientX - dragState.startClientX;
      const dy = e.clientY - dragState.startClientY;
      const newW = Math.max(75, Math.min(Math.round(rect.width - 20), Math.round(dragState.startW + dx)));
      const newH = Math.max(34, Math.min(Math.round(rect.height - 20), Math.round(dragState.startH + dy)));
      updateSalonElement(dragState.id, { width: newW, height: newH });
    }
  };

  const handleCanvasPointerUp = (e) => {
    if (draftStroke) {
      const isValidPen = draftStroke.tool === 'pen' && draftStroke.points.length >= 2;
      const isValidShape =
        draftStroke.tool !== 'pen' &&
        Math.hypot((draftStroke.x2 || 0) - (draftStroke.x1 || 0), (draftStroke.y2 || 0) - (draftStroke.y1 || 0)) >= 6;
      if (isValidPen || isValidShape) {
        addSalonStroke({
          ...draftStroke,
          id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        });
      }
      setDraftStroke(null);
    }
    if (dragState) {
      if (e?.currentTarget?.releasePointerCapture && e.pointerId) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // ignore release pointer capture error
        }
      }
      setDragState(null);
    }
  };

  const handleStartDragTable = (e, table, idx) => {
    if (activeTool !== 'select') return;
    e.stopPropagation();
    setSelection({ kind: 'table', id: table.id });
    const rect = canvasRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
    const safePos = getSafeTableCoords(table, idx);
    setDragState({
      mode: 'move-table',
      id: table.id,
      offsetX: e.clientX - rect.left - safePos.x,
      offsetY: e.clientY - rect.top - safePos.y,
    });
  };

  const handleStartDragElement = (e, el) => {
    if (activeTool !== 'select') return;
    e.stopPropagation();
    setSelection({ kind: 'element', id: el.id });
    const rect = canvasRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
    const safePos = getSafeElementCoords(el);
    setDragState({
      mode: 'move-element',
      id: el.id,
      offsetX: e.clientX - rect.left - safePos.x,
      offsetY: e.clientY - rect.top - safePos.y,
    });
  };

  const handleStartResizeElement = (e, el) => {
    if (activeTool !== 'select') return;
    e.stopPropagation();
    setSelection({ kind: 'element', id: el.id });
    setDragState({
      mode: 'resize-element',
      id: el.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startW: Number(el.width) || 160,
      startH: Number(el.height) || 48,
    });
  };

  const handleAddPresetSection = (preset) => {
    const offset = (salonElements.length % 5) * 22;
    const created = addSalonElement({
      ...preset,
      sublabel: preset.type === 'dancefloor' ? `${brideName} & ${groomName}` : (preset.sublabel || ''),
      x: Math.min(Math.max(24, canvasSize.width - preset.width - 24), 80 + offset),
      y: Math.min(Math.max(24, canvasSize.height - preset.height - 24), 90 + offset),
    });
    setActiveTool('select');
    setSelection({ kind: 'element', id: created.id });
    toast.success(`Sección "${preset.label}" agregada al salón`);
  };

  const selectedTable =
    selection?.kind === 'table'
      ? tablesList.find((t) => t.id === selection.id) || null
      : null;

  const selectedElement =
    selection?.kind === 'element'
      ? salonElements.find((el) => el.id === selection.id) || null
      : null;

  const seatedGuestsSelected = selectedTable ? (tableOccupancyMap[selectedTable.id]?.guests || []) : [];

  const isDrawingMode = activeTool !== 'select';

  return (
    <div className="salon-studio-shell">
      {/* BARRA SUPERIOR 1: HERRAMIENTAS ESTILO PAINT */}
      <div className="paint-toolbar-card card-luxury">
        <div className="paint-toolbar-row">
          <div className="paint-tool-group" role="toolbar" aria-label="Herramientas de dibujo y diseño">
            {[
              { id: 'select', label: 'Mover / Editar', icon: MousePointer2 },
              { id: 'pen', label: 'Pincel', icon: Pencil },
              { id: 'line', label: 'Pared / Línea', icon: Minus },
              { id: 'rect', label: 'Rectángulo', icon: Square },
              { id: 'circle', label: 'Círculo', icon: Circle },
              { id: 'eraser', label: 'Borrador', icon: Eraser },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  className={`paint-tool-btn ${activeTool === tool.id ? 'active' : ''}`}
                  onClick={() => setActiveTool(tool.id)}
                  title={tool.label}
                >
                  <Icon size={14} />
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>

          <div className="paint-divider" />

          {/* PALETA DE COLORES */}
          <div className="paint-colors-group" title="Color de dibujo">
            {PAINT_COLORS.map((col) => (
              <button
                key={col.hex}
                type="button"
                className={`paint-color-dot ${paintColor === col.hex ? 'active' : ''}`}
                style={{ backgroundColor: col.hex }}
                onClick={() => {
                  setPaintColor(col.hex);
                  if (activeTool === 'select' || activeTool === 'eraser') {
                    setActiveTool('pen');
                  }
                }}
                title={col.name}
                aria-label={`Color ${col.name}`}
              />
            ))}
          </div>

          <div className="paint-divider" />

          {/* GROSOR DE TRAZO */}
          <div className="paint-width-group">
            {STROKE_WIDTHS.map((sw) => (
              <button
                key={sw.value}
                type="button"
                className={`paint-width-btn ${strokeWidth === sw.value ? 'active' : ''}`}
                onClick={() => setStrokeWidth(sw.value)}
                title={`Grosor ${sw.label}`}
              >
                {sw.label}
              </button>
            ))}
          </div>

          {/* ACCIONES DE DIBUJO Y SALÓN */}
          <div className="paint-actions-right">
            <button
              type="button"
              className="btn-outline-subtle btn-sm"
              disabled={salonStrokes.length === 0}
              onClick={() => {
                undoSalonStroke();
                toast.info('Último trazo deshecho');
              }}
              title="Deshacer último trazo"
            >
              <Undo2 size={13} /> Deshacer
            </button>

            {salonStrokes.length > 0 && (
              confirmClearStrokes ? (
                <div style={{ display: 'inline-flex', gap: '0.3rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    style={{ background: '#DC2626', borderColor: '#DC2626' }}
                    onClick={() => {
                      clearSalonStrokes();
                      setConfirmClearStrokes(false);
                      toast.info('Dibujos borrados');
                    }}
                  >
                    Sí, limpiar
                  </button>
                  <button
                    type="button"
                    className="btn-outline-subtle btn-sm"
                    onClick={() => setConfirmClearStrokes(false)}
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn-outline-subtle btn-sm"
                  onClick={() => setConfirmClearStrokes(true)}
                  title="Borrar todos los trazos dibujados"
                >
                  <Trash2 size={13} /> Limpiar trazos
                </button>
              )
            )}

            <button
              type="button"
              className="btn-outline-subtle btn-sm"
              onClick={() => {
                autoArrangeTables(canvasSize.width, canvasSize.height);
                toast.success('Mesas alineadas en el salón');
              }}
              title="Alinear mesas simétricamente"
            >
              <Compass size={13} /> Centrar Mesas
            </button>

            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={onOpenCreateTableModal}
            >
              <Plus size={13} /> Nueva Mesa
            </button>
          </div>
        </div>

        {/* BARRA SUPERIOR 2: PALETA DE SECCIONES ARQUITECTÓNICAS PARA AGREGAR */}
        <div className="section-presets-bar">
          <span className="section-presets-label">
            <Layers size={13} /> Agregar sección al salón:
          </span>
          <div className="section-presets-scroll">
            {SECTION_PRESETS.map((preset) => (
              <button
                key={preset.type}
                type="button"
                className="section-preset-chip"
                onClick={() => handleAddPresetSection(preset)}
                title={`Agregar "${preset.label}" al plano`}
              >
                <span>{preset.icon}</span>
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CUERPO PRINCIPAL: CANVAS INTERACTIVO + INSPECTOR LATERAL */}
      <div className="floorplan-layout">
        <div className="floorplan-main">
          <div className="floorplan-toolbar">
            <span className="floorplan-hint">
              {activeTool === 'select' && (
                <>💡 <strong>Modo Mover &amp; Editar ({venueLabel}):</strong> Arrastrá cualquier <strong>mesa</strong>, la <strong>cabina DJ</strong>, la <strong>pista de baile</strong> o cualquier sección. Usá la esquina inferior derecha <strong>⤢</strong> para redimensionar.</>
              )}
              {activeTool === 'pen' && '✏️ Modo Pincel: dibujá a mano alzada paredes, caminos o sectores sobre el plano.'}
              {activeTool === 'line' && '📏 Modo Pared / Línea: hacé clic y arrastrá para trazar una pared recta o división.'}
              {activeTool === 'rect' && '⬜ Modo Rectángulo: hacé clic y arrastrá para delimitar un ambiente, alfombra o patio.'}
              {activeTool === 'circle' && '⭕ Modo Círculo: hacé clic y arrastrá para dibujar zonas circulares, fuentes o livings.'}
              {activeTool === 'eraser' && '🧹 Modo Borrador: hacé clic sobre cualquier trazo dibujado para eliminarlo.'}
            </span>

            {/* CONTROLES DE ANCHO Y LARGO DEL SALÓN */}
            <div className="salon-dimensions-group">
              <div className="salon-length-controls" title="Ajustar el ancho de la zona del salón">
                <span className="salon-length-label">Ancho:</span>
                {[
                  { w: 1000, label: 'Normal' },
                  { w: 1300, label: 'Ancho' },
                  { w: 1700, label: 'XL' },
                ].map((preset) => (
                  <button
                    key={preset.w}
                    type="button"
                    className={`salon-length-btn ${salonWidth === preset.w ? 'active' : ''}`}
                    onClick={() => updateSalonCanvasWidth(preset.w)}
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  className="salon-length-btn"
                  onClick={() => updateSalonCanvasWidth(salonWidth - 200)}
                  disabled={salonWidth <= 750}
                  title="Reducir ancho (-200px)"
                >
                  −
                </button>
                <button
                  type="button"
                  className="salon-length-btn"
                  onClick={() => updateSalonCanvasWidth(salonWidth + 250)}
                  disabled={salonWidth >= 2600}
                  title="Ensanchar más el salón (+250px)"
                >
                  + Más ancho
                </button>
              </div>

              <div className="salon-length-controls" title="Ajustar el largo de la zona del salón">
                <span className="salon-length-label">Largo:</span>
                {[
                  { h: 800, label: 'Normal' },
                  { h: 1050, label: 'Largo' },
                  { h: 1450, label: 'XL' },
                ].map((preset) => (
                  <button
                    key={preset.h}
                    type="button"
                    className={`salon-length-btn ${salonHeight === preset.h ? 'active' : ''}`}
                    onClick={() => updateSalonCanvasHeight(preset.h)}
                  >
                    {preset.label}
                  </button>
                ))}
                <button
                  type="button"
                  className="salon-length-btn"
                  onClick={() => updateSalonCanvasHeight(salonHeight - 200)}
                  disabled={salonHeight <= 650}
                  title="Reducir largo (-200px)"
                >
                  −
                </button>
                <button
                  type="button"
                  className="salon-length-btn"
                  onClick={() => updateSalonCanvasHeight(salonHeight + 250)}
                  disabled={salonHeight >= 2400}
                  title="Alargar más el salón (+250px)"
                >
                  + Más largo
                </button>
              </div>
            </div>
          </div>

          <div className="floor-canvas-viewport">
            <div
              ref={canvasRef}
              className={`floor-canvas mode-${activeTool}`}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
              style={{ touchAction: 'none', width: `${salonWidth}px`, minWidth: '100%', height: `${salonHeight}px` }}
            >
            {/* CAPA SVG PARA DIBUJOS ESTILO PAINT */}
            <svg
              className={`paint-svg-layer ${isDrawingMode ? 'drawing-active' : ''}`}
              width="100%"
              height="100%"
            >
              {salonStrokes.map((st) =>
                renderStrokeSvg(st, activeTool === 'eraser', (id) => removeSalonStroke(id))
              )}
              {draftStroke && renderStrokeSvg(draftStroke, false, () => {})}
            </svg>

            {/* SECCIONES MOVIBLES Y REDIMENSIONABLES DEL SALÓN (CABINA DJ, PISTA, BARRA, ETC.) */}
            {salonElements.map((el) => {
              const isSelected = selection?.kind === 'element' && selection.id === el.id;
              const pos = getSafeElementCoords(el);
              return (
                <div
                  key={el.id}
                  className={`salon-draggable-element ${el.type || 'custom'} ${isSelected ? 'selected' : ''} ${isDrawingMode ? 'pass-through' : ''}`}
                  style={{
                    width: `${pos.w}px`,
                    height: `${pos.h}px`,
                    transform: `translate(${pos.x}px, ${pos.y}px) rotate(${Number(el.rotation) || 0}deg)`,
                    backgroundColor: el.color || '#FAF5EE',
                    borderColor: el.borderColor || '#B86B58',
                    borderStyle: el.dashed ? 'dashed' : 'solid',
                    color: el.textColor || '#5B1322',
                  }}
                  onPointerDown={(e) => handleStartDragElement(e, el)}
                >
                  <div className="salon-el-content">
                    <span className="salon-el-title">
                      {el.icon && <span className="salon-el-icon">{el.icon}</span>}
                      <span>{el.label}</span>
                    </span>
                    {el.sublabel && (
                      <span className="salon-el-sub font-display">{el.sublabel}</span>
                    )}
                  </div>

                  {isSelected && activeTool === 'select' && (
                    <button
                      type="button"
                      className="salon-resize-handle"
                      onPointerDown={(e) => handleStartResizeElement(e, el)}
                      title="Arrastrá para cambiar tamaño"
                      aria-label="Cambiar tamaño de sección"
                    >
                      ⤢
                    </button>
                  )}
                </div>
              );
            })}

            {/* MESAS MOVIBLES CON SILLAS REALES */}
            {tablesList.map((table, idx) => {
              const isSelected = selection?.kind === 'table' && selection.id === table.id;
              const occupancyInfo = tableOccupancyMap[table.id] || { totalSeated: 0, guests: [] };
              const occ = occupancyInfo.totalSeated;
              const cap = Number(table.capacity) || 10;
              const isFull = occ >= cap;
              const safePos = getSafeTableCoords(table, idx);
              const visibleChairs = Math.min(cap, 12);

              return (
                <div
                  key={table.id}
                  className={`table-visual-node ${table.shape || 'round'} ${isSelected ? 'selected' : ''} ${isFull ? 'full' : ''} ${isDrawingMode ? 'pass-through' : ''}`}
                  style={{
                    transform: `translate(${safePos.x}px, ${safePos.y}px)`,
                    borderColor: table.color || 'var(--burgundy-700)',
                  }}
                  onPointerDown={(e) => handleStartDragTable(e, table, idx)}
                >
                  <div className="table-center-content">
                    <span className="table-visual-name">{table.name}</span>
                    <span className="table-visual-capacity">
                      {occ} / {cap} pax
                    </span>
                    {occupancyInfo.guests.length > 0 && (
                      <span className="table-visual-groups">
                        {occupancyInfo.guests.length} {occupancyInfo.guests.length === 1 ? 'grupo' : 'grupos'}
                      </span>
                    )}
                  </div>

                  <div className="chairs-indicator">
                    {Array.from({ length: visibleChairs }).map((_, cIdx) => (
                      <span
                        key={cIdx}
                        className={`chair-dot ${cIdx < occ ? 'occupied' : 'empty'}`}
                        style={getChairDotStyle(cIdx, visibleChairs, table.shape || 'round')}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
            </div>
          </div>

          {/* LEYENDA INFERIOR */}
          <div className="floorplan-legend-bar">
            <span><i className="legend-dot occupied" /> Asiento ocupado</span>
            <span><i className="legend-dot empty" /> Asiento libre</span>
            <span><i className="legend-dot selected" /> Seleccionado</span>
            <button
              type="button"
              className="legend-reset-link"
              onClick={() => {
                resetSalonLayout();
                toast.info('Salón restaurado al diseño base');
              }}
              title="Restaurar secciones base del salón"
            >
              <RotateCcw size={12} /> Restaurar salón base
            </button>
            <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--burgundy-800)' }}>
              {tablesList.length} mesas • {salonElements.length} secciones • {totalSeatedPeople}/{totalCapacitySalon} pax
            </span>
          </div>
        </div>

        {/* INSPECTOR LATERAL CONTEXTUAL (MESA O SECCIÓN DEL SALÓN) */}
        <div className="floorplan-sidebar card-luxury">
          {selectedElement ? (
            <div className="table-details-panel">
              <div className="panel-title-wrap">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                  <span className="badge badge-gold">SECCIÓN DEL SALÓN</span>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      type="button"
                      className="btn-icon-subtle"
                      title="Duplicar sección"
                      onClick={() => {
                        const copy = addSalonElement({
                          ...selectedElement,
                          label: `${selectedElement.label} (copia)`,
                          x: (Number(selectedElement.x) || 60) + 24,
                          y: (Number(selectedElement.y) || 60) + 24,
                        });
                        setSelection({ kind: 'element', id: copy.id });
                        toast.success('Sección duplicada');
                      }}
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon-subtle danger"
                      title="Eliminar sección"
                      onClick={() => {
                        deleteSalonElement(selectedElement.id);
                        setSelection(tablesList[0]?.id ? { kind: 'table', id: tablesList[0].id } : null);
                        toast.info('Sección eliminada del salón');
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                  <label className="field-micro-label">NOMBRE DE LA SECCIÓN:</label>
                  <input
                    type="text"
                    value={selectedElement.label || ''}
                    onChange={(e) => updateSalonElement(selectedElement.id, { label: e.target.value })}
                    placeholder="Ej. Cabina DJ, Barra, Patio..."
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                  <label className="field-micro-label">SUBTÍTULO (OPCIONAL):</label>
                  <input
                    type="text"
                    value={selectedElement.sublabel || ''}
                    onChange={(e) => updateSalonElement(selectedElement.id, { sublabel: e.target.value })}
                    placeholder="Ej. Yanet & Julián / Acceso Sur"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                  <label className="field-micro-label">ÍCONO:</label>
                  <div className="inspector-icon-grid">
                    {ICON_OPTIONS.map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        className={`inspector-icon-btn ${selectedElement.icon === ic ? 'active' : ''}`}
                        onClick={() => updateSalonElement(selectedElement.id, { icon: ic })}
                      >
                        {ic}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="inspector-sliders-box">
                  <div className="inspector-slider-row">
                    <label>Ancho: <strong>{Math.round(selectedElement.width || 160)}px</strong></label>
                    <input
                      type="range"
                      min="80"
                      max="460"
                      value={Math.round(selectedElement.width || 160)}
                      onChange={(e) => updateSalonElement(selectedElement.id, { width: Number(e.target.value) })}
                    />
                  </div>
                  <div className="inspector-slider-row">
                    <label>Alto: <strong>{Math.round(selectedElement.height || 54)}px</strong></label>
                    <input
                      type="range"
                      min="36"
                      max="360"
                      value={Math.round(selectedElement.height || 54)}
                      onChange={(e) => updateSalonElement(selectedElement.id, { height: Number(e.target.value) })}
                    />
                  </div>
                  <div className="inspector-slider-row">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label>Rotación: <strong>{Number(selectedElement.rotation) || 0}°</strong></label>
                      <button
                        type="button"
                        className="btn-outline-subtle"
                        style={{ padding: '0.18rem 0.5rem', fontSize: '0.7rem' }}
                        onClick={() =>
                          updateSalonElement(selectedElement.id, {
                            rotation: ((Number(selectedElement.rotation) || 0) + 45) % 360,
                          })
                        }
                      >
                        <RotateCw size={11} /> +45°
                      </button>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="355"
                      step="5"
                      value={Number(selectedElement.rotation) || 0}
                      onChange={(e) => updateSalonElement(selectedElement.id, { rotation: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div style={{ marginTop: '0.85rem' }}>
                  <label className="field-micro-label">ESTILO DE COLOR:</label>
                  <div className="inspector-theme-grid">
                    {ELEMENT_THEMES.map((th) => (
                      <button
                        key={th.name}
                        type="button"
                        className="inspector-theme-pill"
                        style={{
                          background: th.color,
                          borderColor: th.borderColor,
                          color: th.textColor,
                        }}
                        onClick={() =>
                          updateSalonElement(selectedElement.id, {
                            color: th.color,
                            borderColor: th.borderColor,
                            textColor: th.textColor,
                          })
                        }
                      >
                        {th.name}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="checkbox-custom-label" style={{ marginTop: '0.85rem' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(selectedElement.dashed)}
                    onChange={(e) => updateSalonElement(selectedElement.id, { dashed: e.target.checked })}
                  />
                  <span>Borde punteado (estilo pista / zona abierta)</span>
                </label>
              </div>
            </div>
          ) : selectedTable ? (
            <div className="table-details-panel">
              <div className="panel-title-wrap">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <span className="badge-burgundy badge">
                    {selectedTable.shape?.toUpperCase() || 'REDONDA'}
                  </span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="btn-icon-subtle"
                      title="Editar detalles completos"
                      onClick={() => onOpenEditTableModal(selectedTable)}
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon-subtle danger"
                      title="Eliminar mesa"
                      onClick={() => {
                        deleteTable(selectedTable.id);
                        setSelection(null);
                        toast.info('Mesa eliminada del salón');
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: '0.8rem' }}>
                  <label className="field-micro-label">NOMBRE DE LA MESA:</label>
                  <input
                    type="text"
                    className="input-luxury"
                    value={selectedTable.name}
                    onChange={(e) => updateTable(selectedTable.id, { name: e.target.value })}
                    style={{ fontSize: '0.92rem', fontWeight: 700, padding: '0.45rem 0.65rem', color: 'var(--burgundy-800)' }}
                  />
                </div>

                <div className="capacity-control-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div>
                      <span className="capacity-label-bold">CAPACIDAD MÁXIMA</span>
                      <span className="capacity-seated-hint">
                        Sentados: <strong>{tableOccupancyMap[selectedTable.id]?.totalSeated || 0} pax</strong>
                        {(tableOccupancyMap[selectedTable.id]?.totalChildren || 0) > 0 && (
                          <span> • 🧒 {tableOccupancyMap[selectedTable.id].totalChildren}</span>
                        )}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <button
                        type="button"
                        className="btn-step-count"
                        onClick={() => onTableCapacityChange(selectedTable.id, (selectedTable.capacity || 10) - 1)}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        className="input-step-count"
                        value={selectedTable.capacity || 10}
                        onChange={(e) => onTableCapacityChange(selectedTable.id, Number(e.target.value))}
                        min="1"
                        max="35"
                      />
                      <button
                        type="button"
                        className="btn-step-count"
                        onClick={() => onTableCapacityChange(selectedTable.id, (selectedTable.capacity || 10) + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {tableCapacityError && (
                    <div className="capacity-error-callout">
                      ⚠️ {tableCapacityError}
                    </div>
                  )}
                </div>
              </div>

              <div className="seated-guests-list">
                <span className="section-label">Invitados sentados en esta mesa:</span>
                {seatedGuestsSelected.length === 0 ? (
                  <p className="no-seated-notice">No hay comensales ubicados aún.</p>
                ) : (
                  seatedGuestsSelected.map((guest) => {
                    const hc = getGuestHeadcount(guest);
                    const members = Array.isArray(guest.familyMembers) ? guest.familyMembers.filter(Boolean) : [];
                    return (
                      <div key={guest.id} className="seated-guest-row">
                        <div className="guest-row-info">
                          <strong>{guest.isChild && hc.total === 1 ? '🧒 ' : ''}{guest.name}</strong>
                          {members.length > 0 && (
                            <div className="seated-members-line">{members.join(' · ')}</div>
                          )}
                          {hc.total > 1 && <span className="comp-tag">{hc.total} pax </span>}
                          {hc.children > 0 && <span className="comp-tag">🧒 {hc.children} </span>}
                          <span className="guest-menu-tag">🍴 {guest.menu}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.28rem', alignItems: 'center' }}>
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            style={{ width: '28px', height: '28px' }}
                            title="Ver Pase QR"
                            onClick={() => onOpenQrGuest(guest)}
                          >
                            <QrCode size={12} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            style={{ width: '28px', height: '28px' }}
                            title="Editar invitado e integrantes"
                            onClick={() => onOpenEditGuestModal(guest)}
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-subtle danger"
                            style={{ width: '28px', height: '28px' }}
                            title="Quitar de esta mesa"
                            onClick={() => onAssignGuest(guest.id, null)}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="assign-more-wrap">
                <span className="section-label">Asignar otro invitado aquí:</span>
                <select
                  className="select-custom"
                  onChange={(e) => {
                    if (e.target.value) {
                      onAssignGuest(e.target.value, selectedTable.id);
                      e.target.value = '';
                    }
                  }}
                  defaultValue=""
                >
                  <option value="" disabled>Seleccionar invitado...</option>
                  {guestsList
                    .filter((g) => g.tableId !== selectedTable.id)
                    .map((g) => {
                      const pax = getGuestHeadcount(g).total;
                      return (
                        <option key={g.id} value={g.id}>
                          {g.name} ({pax} pax) • {g.tableId ? `Mover de ${tablesList.find((t) => t.id === g.tableId)?.name || 'otra'}` : 'Sin mesa'}
                        </option>
                      );
                    })}
                </select>

                {unassignedGuests.length > 0 && (
                  <div className="floor-unassigned-quick">
                    <span className="section-label" style={{ marginTop: '0.85rem' }}>
                      Sin mesa ({unassignedGuests.length}) — clic para sentar aquí:
                    </span>
                    <div className="floor-unassigned-pills">
                      {unassignedGuests.map((ug) => (
                        <button
                          key={`quick-seat-${ug.id}`}
                          type="button"
                          className="floor-quick-seat-btn"
                          onClick={() => onAssignGuest(ug.id, selectedTable.id)}
                        >
                          <Plus size={12} />
                          <span>{ug.name}</span>
                          <small>({1 + (Number(ug.companions) || 0)})</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="no-table-selected">
              <div className="select-table-icon">🎨</div>
              <h4>Diseñador de Salón 2D</h4>
              <p>
                Hacé clic en cualquier <strong>mesa</strong>, en la <strong>Cabina DJ</strong>, la <strong>Pista de Baile</strong> o cualquier sección para moverla, redimensionarla o editarla. También podés dibujar paredes y zonas con las herramientas de arriba.
              </p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .salon-studio-shell {
          display: flex;
          flex-direction: column;
          gap: 1.15rem;
          width: 100%;
          min-width: 0;
        }

        .paint-toolbar-card {
          padding: 0.9rem 1.05rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .paint-toolbar-row {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-wrap: wrap;
        }

        .paint-tool-group {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          padding: 3px;
          border-radius: var(--radius-md);
          flex-wrap: wrap;
        }

        .paint-tool-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.42rem 0.72rem;
          border-radius: 8px;
          font-size: 0.76rem;
          font-weight: 600;
          color: var(--text-secondary);
          background: transparent;
          white-space: nowrap;
        }

        .paint-tool-btn:hover {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
        }

        .paint-tool-btn.active {
          background: var(--burgundy-700);
          color: #FFFFFF;
          box-shadow: 0 3px 10px rgba(91, 19, 34, 0.22);
        }

        .paint-divider {
          width: 1px;
          height: 24px;
          background: var(--border-gold-subtle);
        }

        .paint-colors-group {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }

        .paint-color-dot {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          border: 2px solid #FFFFFF;
          box-shadow: 0 0 0 1px rgba(45, 20, 26, 0.2);
          padding: 0;
        }

        .paint-color-dot.active {
          transform: scale(1.18);
          box-shadow: 0 0 0 2px var(--burgundy-700);
        }

        .paint-width-group {
          display: inline-flex;
          gap: 0.25rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: 999px;
          padding: 2px;
        }

        .paint-width-btn {
          padding: 0.25rem 0.6rem;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 600;
          background: transparent;
          color: var(--text-secondary);
        }

        .paint-width-btn.active {
          background: var(--burgundy-700);
          color: #FFFFFF;
        }

        .paint-actions-right {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          margin-left: auto;
          flex-wrap: wrap;
        }

        .section-presets-bar {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding-top: 0.65rem;
          border-top: 1px dashed rgba(184, 107, 88, 0.26);
          flex-wrap: wrap;
        }

        .section-presets-label {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.73rem;
          font-weight: 700;
          color: var(--burgundy-800);
          white-space: nowrap;
        }

        .section-presets-scroll {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          flex-wrap: wrap;
          flex: 1;
        }

        .section-preset-chip {
          display: inline-flex;
          align-items: center;
          gap: 0.32rem;
          padding: 0.3rem 0.65rem;
          border-radius: 999px;
          background: #FFFFFF;
          border: 1px solid var(--border-gold-subtle);
          color: var(--burgundy-900);
          font-size: 0.72rem;
          font-weight: 600;
          white-space: nowrap;
        }

        .section-preset-chip:hover {
          background: var(--burgundy-50);
          border-color: var(--burgundy-600);
          transform: translateY(-1px);
        }

        /* CANVAS Y ELEMENTOS MOVIBLES */
        .floor-canvas.mode-pen,
        .floor-canvas.mode-line,
        .floor-canvas.mode-rect,
        .floor-canvas.mode-circle {
          cursor: crosshair;
        }

        .floor-canvas.mode-eraser {
          cursor: not-allowed;
        }

        .paint-svg-layer {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 4;
          pointer-events: none;
        }

        .paint-svg-layer.drawing-active {
          z-index: 55;
          pointer-events: auto;
        }

        .salon-draggable-element {
          position: absolute;
          top: 0;
          left: 0;
          z-index: 8;
          border-width: 2px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 0.4rem 0.65rem;
          user-select: none;
          cursor: grab;
          box-shadow: 0 6px 18px rgba(45, 16, 22, 0.08);
          transition: box-shadow 0.16s ease;
        }

        .salon-draggable-element:active {
          cursor: grabbing;
          z-index: 48;
        }

        .salon-draggable-element.dj,
        .salon-draggable-element.entrance {
          border-radius: 999px;
        }

        .salon-draggable-element.dancefloor {
          z-index: 6;
        }

        .salon-draggable-element.selected {
          box-shadow: 0 0 0 3px rgba(91, 19, 34, 0.28), 0 10px 26px rgba(91, 19, 34, 0.16);
          z-index: 36;
        }

        .salon-draggable-element.pass-through,
        .table-visual-node.pass-through {
          pointer-events: none;
          opacity: 0.88;
        }

        .salon-el-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          max-width: 100%;
          overflow: hidden;
          pointer-events: none;
        }

        .salon-el-title {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          line-height: 1.2;
          text-transform: uppercase;
        }

        .salon-el-sub {
          font-size: 1.05rem;
          font-style: italic;
          opacity: 0.85;
          margin-top: 0.15rem;
        }

        .salon-resize-handle {
          position: absolute;
          right: -10px;
          bottom: -10px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: var(--burgundy-700);
          color: #FFFFFF;
          border: 2px solid #FFFFFF;
          box-shadow: 0 2px 8px rgba(45, 16, 22, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.7rem;
          cursor: nwse-resize;
          z-index: 45;
          padding: 0;
        }

        .legend-reset-link {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          background: transparent;
          color: var(--burgundy-700);
          font-size: 0.73rem;
          font-weight: 600;
          padding: 0.18rem 0.5rem;
          border-radius: 999px;
          border: 1px solid var(--border-gold-subtle);
        }

        .legend-reset-link:hover {
          background: var(--burgundy-50);
        }

        /* INSPECTOR DE SECCIÓN */
        .inspector-icon-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.3rem;
        }

        .inspector-icon-btn {
          height: 30px;
          border-radius: 8px;
          background: #FFFFFF;
          border: 1px solid var(--border-gold-subtle);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.9rem;
        }

        .inspector-icon-btn.active {
          background: var(--burgundy-100);
          border-color: var(--burgundy-700);
        }

        .inspector-sliders-box {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          border-radius: var(--radius-md);
          padding: 0.75rem;
        }

        .inspector-slider-row {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .inspector-slider-row label {
          font-size: 0.74rem;
          color: var(--text-secondary);
        }

        .inspector-slider-row input[type="range"] {
          width: 100%;
          accent-color: var(--burgundy-700);
          padding: 0;
        }

        .inspector-theme-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
        }

        .inspector-theme-pill {
          padding: 0.26rem 0.58rem;
          border-radius: 999px;
          border: 1.5px solid;
          font-size: 0.71rem;
          font-weight: 700;
        }

        .salon-dimensions-group {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          flex-wrap: wrap;
        }

        .floor-canvas-viewport {
          width: 100%;
          overflow-x: auto;
          overflow-y: hidden;
          border: 1px solid var(--border-gold-subtle);
          border-top: none;
          background: #F4EDE4;
        }

        .floor-canvas-viewport .floor-canvas {
          border: none;
        }

        .salon-length-controls {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          flex-wrap: wrap;
          background: var(--surface-card-subtle);
          border: 1px solid var(--border-gold-subtle);
          padding: 3px 6px;
          border-radius: 999px;
        }

        .salon-length-label {
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--burgundy-800);
          padding: 0 0.25rem;
        }

        .salon-length-btn {
          padding: 0.22rem 0.58rem;
          border-radius: 999px;
          font-size: 0.71rem;
          font-weight: 600;
          background: #FFFFFF;
          color: var(--text-secondary);
          border: 1px solid var(--border-gold-subtle);
          white-space: nowrap;
        }

        .salon-length-btn:hover:not(:disabled) {
          background: var(--burgundy-50);
          color: var(--burgundy-700);
          border-color: var(--burgundy-600);
        }

        .salon-length-btn.active {
          background: var(--burgundy-700);
          color: #FFFFFF;
          border-color: var(--burgundy-700);
        }

        .salon-length-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .floorplan-sidebar {
          position: sticky;
          top: 118px;
          max-height: calc(100vh - 138px);
          overflow-y: auto;
        }

        @media (max-width: 1100px) {
          .floorplan-layout {
            grid-template-columns: 1fr !important;
          }
          .floorplan-sidebar {
            position: static;
            max-height: none;
          }
        }
      `}</style>
    </div>
  );
};

export default SalonFloorplanEditor;
