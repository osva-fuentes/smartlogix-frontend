import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useInventarioStore } from './store';

const API = {
  inventario: 'http://localhost:8080',
  envios:     'http://localhost:8081',
  pedidos:    'http://localhost:8082',
  notif:      'http://localhost:8083',
  usuarios:   'http://localhost:8084',
  integ:      'http://localhost:8085',
};

const TOKEN = 'SmartLogix-Token-2024';
const headers = { 'Content-Type': 'application/json', Authorization: TOKEN };

// ── Colores por pestaña ──────────────────────────────────────────────────────
const TAB_META = {
  inventario:     { label: 'MS-Inventario',     color: '#0d6efd', badge: 'Singleton · Observer'   },
  envios:         { label: 'MS-Envíos',         color: '#198754', badge: 'Strategy Pattern'        },
  pedidos:        { label: 'MS-Pedidos',        color: '#fd7e14', badge: 'Facade Pattern'          },
  notificaciones: { label: 'MS-Notificaciones', color: '#dc3545', badge: 'Observer · Kafka'        },
  usuarios:       { label: 'MS-Usuarios',       color: '#6f42c1', badge: 'Factory Method'          },
  integraciones:  { label: 'MS-Integraciones',  color: '#0dcaf0', badge: 'Adapter Pattern'         },
};

// ── Componente reutilizable de respuesta ─────────────────────────────────────
function Respuesta({ data, error, loading }) {
  if (loading) return <div className="alert alert-secondary mt-3 small">⏳ Enviando request...</div>;
  if (error)   return <div className="alert alert-danger   mt-3 small">❌ {error}</div>;
  if (data)    return <div className="alert alert-success  mt-3 small fw-bold">✅ {data}</div>;
  return null;
}

// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const { stock, mensaje, tipoAlerta, comprarProducto } = useInventarioStore();
  const [activeTab, setActiveTab] = useState('inventario');

  // Estados de cada formulario
  const [envio,   setEnvio]   = useState({ tipo: 'estandar', pedidoId: '1' });
  const [pedido,  setPedido]  = useState({ productoId: '1', tipoEnvio: 'estandar', cliente: '' });
  const [notif,   setNotif]   = useState({ mensaje: '', pedidoId: '1' });
  const [usuario, setUsuario] = useState({ tipo: 'PYME', nombre: '' });
  const [integ,   setInteg]   = useState({ productoId: '1', nuevoStock: '10', plataforma: 'ambos' });

  // Estados de respuesta
  const [res, setRes] = useState({});
  const [err, setErr] = useState({});
  const [loading, setLoading] = useState({});

  const call = async (tab, url, method = 'GET') => {
    setLoading(l => ({ ...l, [tab]: true }));
    setRes(r => ({ ...r, [tab]: null }));
    setErr(e => ({ ...e, [tab]: null }));
    try {
      const resp = await fetch(url, { method, headers });
      const text = await resp.text();
      if (!resp.ok) throw new Error(text || `Error ${resp.status}`);
      setRes(r => ({ ...r, [tab]: text }));
    } catch (e) {
      setErr(er => ({ ...er, [tab]: e.message }));
    } finally {
      setLoading(l => ({ ...l, [tab]: false }));
    }
  };

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleEnvio = () =>
    call('envios', `${API.envios}/api/envios/calcular/${envio.pedidoId}?tipo=${envio.tipo}`);

  const handlePedido = async () => {
    setLoading(l => ({ ...l, pedidos: true }));
    setRes(r => ({ ...r, pedidos: null }));
    setErr(e => ({ ...e, pedidos: null }));
    try {
      const resp = await fetch(`${API.pedidos}/api/pedidos/procesar`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          productoId: Number(pedido.productoId),
          tipoEnvio: pedido.tipoEnvio,
          nombreCliente: pedido.cliente
        })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.mensaje || `Error ${resp.status}`);
      // El backend ahora devuelve un objeto PedidoResponseDTO con datos reales de ms-inventario
      setRes(r => ({ ...r, pedidos: data.resumenPedido }));
    } catch (e) {
      setErr(er => ({ ...er, pedidos: e.message }));
    } finally {
      setLoading(l => ({ ...l, pedidos: false }));
    }
  };

  const handleNotif = () =>
    call('notif',
      `${API.notif}/api/notificaciones/enviar?mensaje=${encodeURIComponent(notif.mensaje)}&pedidoId=${notif.pedidoId}`,
      'POST');

  const handleUsuario = () =>
    call('usuarios',
      `${API.usuarios}/api/usuarios/crear?tipo=${usuario.tipo}&nombre=${encodeURIComponent(usuario.nombre)}`,
      'POST');

  const handleInteg = () =>
    call('integ',
      `${API.integ}/api/integraciones/sincronizar?productoId=${integ.productoId}&nuevoStock=${integ.nuevoStock}&plataforma=${integ.plataforma}`,
      'POST');

  // ── Render ─────────────────────────────────────────────────────────────────
  const active = TAB_META[activeTab];

  return (
    <div style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif" }}>

      {/* ── Navbar ── */}
      <nav className="navbar navbar-dark shadow-sm mb-0" style={{ background: '#0f1923' }}>
        <div className="container-fluid px-4">
          <span className="navbar-brand fw-bold fs-5">
            ⚡ SmartLogix <span className="text-primary">SaaS</span> Dashboard
          </span>
          <span className="badge px-3 py-2" style={{ background: '#1e3a5f', color: '#7eb8f7', fontSize: '0.7rem' }}>
            6 Microservicios · Docker · Spring Boot
          </span>
        </div>
      </nav>

      {/* ── Banner de arquitectura ── */}
      <div style={{ background: 'linear-gradient(90deg,#0f1923,#1a2d45)', borderBottom: '1px solid #1e3a5f' }}
           className="px-4 py-2 d-flex align-items-center gap-3">
        {Object.entries(TAB_META).map(([key, m]) => (
          <span key={key} className="badge rounded-pill"
                style={{ background: activeTab === key ? m.color : '#1e3a5f',
                         color: activeTab === key ? '#fff' : '#7eb8f7',
                         fontSize: '0.65rem', cursor: 'pointer', transition: 'all .2s' }}
                onClick={() => setActiveTab(key)}>
            :{key === 'inventario' ? '8080' : key === 'envios' ? '8081' : key === 'pedidos' ? '8082' :
               key === 'notificaciones' ? '8083' : key === 'usuarios' ? '8084' : '8085'}
          </span>
        ))}
      </div>

      <div className="container py-4">

        {/* ── Tabs ── */}
        <ul className="nav nav-tabs mb-4" style={{ borderBottom: '2px solid #dee2e6' }}>
          {Object.entries(TAB_META).map(([key, m]) => (
            <li className="nav-item" key={key}>
              <button
                onClick={() => setActiveTab(key)}
                className={`nav-link fw-semibold ${activeTab === key ? 'active' : 'text-secondary'}`}
                style={activeTab === key ? { borderBottom: `3px solid ${m.color}`, color: m.color } : {}}>
                {m.label}
              </button>
            </li>
          ))}
        </ul>

        {/* ── Header de sección ── */}
        <div className="card border-0 shadow-sm mb-4 p-3"
             style={{ borderLeft: `5px solid ${active.color} !important`,
                      background: '#fff', borderRadius: 12 }}>
          <div className="d-flex align-items-center gap-3">
            <div style={{ width: 10, height: 40, background: active.color, borderRadius: 4 }}/>
            <div>
              <h5 className="mb-0 fw-bold">{active.label}</h5>
              <small className="text-muted">{active.badge} · Puerto {
                activeTab === 'inventario' ? '8080' : activeTab === 'envios' ? '8081' :
                activeTab === 'pedidos' ? '8082' : activeTab === 'notificaciones' ? '8083' :
                activeTab === 'usuarios' ? '8084' : '8085'
              }</small>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* INVENTARIO */}
        {activeTab === 'inventario' && (
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="card shadow border-0" style={{ borderRadius: 16 }}>
                <div className="card-header text-white fw-bold py-3" style={{ background: '#0d6efd', borderRadius: '16px 16px 0 0' }}>
                  Control de Stock en Vivo
                </div>
                <div className="card-body p-4 text-center">
                  <div className="display-1 fw-bold mb-1" style={{ color: '#0d6efd' }}>{stock}</div>
                  <p className="text-muted mb-1 small">unidades disponibles · Oracle DB</p>
                  <hr/>
                  <p className="text-muted small px-2">
                    Presiona el botón para enviar un <code>POST /api/inventario/descontar/1</code> al backend.<br/>
                    Si el stock baja de 5, el <strong>Observer Pattern</strong> gatilla la alerta automática.
                  </p>
                  <button className="btn btn-primary btn-lg w-100 fw-bold mt-2"
                          onClick={comprarProducto} disabled={stock <= 0}>
                    {stock > 0 ? '🛒 Descontar 1 Unidad' : '❌ Stock Agotado'}
                  </button>
                  {mensaje && (
                    <div className={`alert alert-${tipoAlerta} mt-3 mb-0 text-start small`}>
                      {mensaje}
                    </div>
                  )}
                </div>
                <div className="card-footer text-muted small text-center py-2">
                  Patrón Singleton · Spring Data JPA · API Gateway Filter
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* ENVIOS */}
        {activeTab === 'envios' && (
          <div className="row justify-content-center">
            <div className="col-md-7">
              <div className="card shadow border-0" style={{ borderRadius: 16 }}>
                <div className="card-header text-white fw-bold py-3" style={{ background: '#198754', borderRadius: '16px 16px 0 0' }}>
                  Calcular Envío — Strategy Pattern
                </div>
                <div className="card-body p-4">
                  <p className="text-muted small mb-3">
                    El backend inyecta dinámicamente la estrategia de envío seleccionada a través de <code>EnvioFactory</code> sin modificar el código base.
                  </p>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">ID del Pedido</label>
                    <input type="number" className="form-control" value={envio.pedidoId}
                           onChange={e => setEnvio(v => ({ ...v, pedidoId: e.target.value }))} min="1"/>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Estrategia de Envío</label>
                    <div className="d-flex gap-2">
                      {['estandar', 'express'].map(t => (
                        <button key={t}
                          className={`btn flex-fill ${envio.tipo === t ? 'btn-success' : 'btn-outline-success'}`}
                          onClick={() => setEnvio(v => ({ ...v, tipo: t }))}>
                          {t === 'estandar' ? '📦 Estándar (3-5 días)' : '🚀 Express (24h)'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="alert alert-light border small mb-3">
                    <strong>Endpoint:</strong> <code>GET /api/envios/calcular/{envio.pedidoId}?tipo={envio.tipo}</code>
                  </div>
                  <button className="btn btn-success w-100 fw-bold" onClick={handleEnvio}>
                    Calcular con Strategy Pattern
                  </button>
                  <Respuesta data={res.envios} error={err.envios} loading={loading.envios}/>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* PEDIDOS */}
        {activeTab === 'pedidos' && (
          <div className="row justify-content-center">
            <div className="col-md-7">
              <div className="card shadow border-0" style={{ borderRadius: 16 }}>
                <div className="card-header text-white fw-bold py-3" style={{ background: '#fd7e14', borderRadius: '16px 16px 0 0' }}>
                  Procesar Pedido — Facade Pattern
                </div>
                <div className="card-body p-4">
                  <p className="text-muted small mb-3">
                    El <code>PedidoFacade</code> oculta la complejidad de coordinar stock, envío y registro detrás de un único método simple.
                  </p>
                  <div className="row g-3 mb-3">
                    <div className="col-sm-6">
                      <label className="form-label fw-semibold small">ID del Producto</label>
                      <input type="number" className="form-control" value={pedido.productoId}
                             onChange={e => setPedido(v => ({ ...v, productoId: e.target.value }))} min="1"/>
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label fw-semibold small">Nombre del Cliente</label>
                      <input type="text" className="form-control" placeholder="Ej: Juan Pérez"
                             value={pedido.cliente}
                             onChange={e => setPedido(v => ({ ...v, cliente: e.target.value }))}/>
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold small">Tipo de Envío</label>
                      <select className="form-select"
                              value={pedido.tipoEnvio}
                              onChange={e => setPedido(v => ({ ...v, tipoEnvio: e.target.value }))}>
                        <option value="estandar">Estándar 3-5 días — $2.990</option>
                        <option value="express">Express 24h — $5.990</option>
                      </select>
                    </div>
                  </div>
                  <div className="alert alert-light border small mb-3">
                    <strong>Endpoint:</strong> <code>POST /api/pedidos/procesar</code> (JSON body)<br/>
                    <strong>Facade coordina:</strong> RestTemplate → ms-inventario (datos reales) → calcular envío → armar respuesta
                  </div>
                  <button className="btn fw-bold w-100 text-white"
                          style={{ background: '#fd7e14' }}
                          onClick={handlePedido}
                          disabled={!pedido.cliente}>
                    Procesar con Facade Pattern
                  </button>
                  <Respuesta data={res.pedidos} error={err.pedidos} loading={loading.pedidos}/>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* NOTIFICACIONES */}
        {activeTab === 'notificaciones' && (
          <div className="row justify-content-center">
            <div className="col-md-7">
              <div className="card shadow border-0" style={{ borderRadius: 16 }}>
                <div className="card-header text-white fw-bold py-3" style={{ background: '#dc3545', borderRadius: '16px 16px 0 0' }}>
                  Publicar Evento — Observer Pattern
                </div>
                <div className="card-body p-4">
                  <p className="text-muted small mb-3">
                    Al enviar, el backend publica un <code>NotificacionEvent</code> mediante <code>ApplicationEventPublisher</code>. El <code>NotificacionListener</code> lo captura automáticamente sin acoplamiento directo.
                  </p>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">ID del Pedido</label>
                    <input type="number" className="form-control" value={notif.pedidoId}
                           onChange={e => setNotif(v => ({ ...v, pedidoId: e.target.value }))} min="1"/>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Mensaje de Notificación</label>
                    <input type="text" className="form-control"
                           placeholder="Ej: Stock crítico, reponer urgente"
                           value={notif.mensaje}
                           onChange={e => setNotif(v => ({ ...v, mensaje: e.target.value }))}/>
                  </div>
                  <div className="alert alert-light border small mb-3">
                    <strong>Endpoint:</strong> <code>POST /api/notificaciones/enviar</code><br/>
                    <strong>Observer:</strong> el Listener reacciona automáticamente en los logs del servidor
                  </div>
                  <button className="btn btn-danger w-100 fw-bold" onClick={handleNotif}
                          disabled={!notif.mensaje}>
                    Publicar Evento Observer
                  </button>
                  <Respuesta data={res.notif} error={err.notif} loading={loading.notif}/>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* USUARIOS */}
        {activeTab === 'usuarios' && (
          <div className="row justify-content-center">
            <div className="col-md-7">
              <div className="card shadow border-0" style={{ borderRadius: 16 }}>
                <div className="card-header text-white fw-bold py-3" style={{ background: '#6f42c1', borderRadius: '16px 16px 0 0' }}>
                  Crear Usuario — Factory Method Pattern
                </div>
                <div className="card-body p-4">
                  <p className="text-muted small mb-3">
                    El <code>UsuarioFactory</code> instancia la clase concreta correcta (<code>Pyme</code> o <code>Admin</code>) según el tipo, aplicando polimorfismo controlado sin exponer la lógica de creación.
                  </p>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Nombre del Usuario</label>
                    <input type="text" className="form-control" placeholder="Ej: María González"
                           value={usuario.nombre}
                           onChange={e => setUsuario(v => ({ ...v, nombre: e.target.value }))}/>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Tipo de Usuario</label>
                    <div className="d-flex gap-2">
                      {['PYME', 'ADMIN'].map(t => (
                        <button key={t}
                          className={`btn flex-fill ${usuario.tipo === t ? 'btn-purple' : 'btn-outline-secondary'}`}
                          style={usuario.tipo === t ? { background: '#6f42c1', color: '#fff', border: 'none' } : {}}
                          onClick={() => setUsuario(v => ({ ...v, tipo: t }))}>
                          {t === 'PYME' ? '🏪 Pyme' : '🔑 Admin'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="alert alert-light border small mb-3">
                    <strong>Endpoint:</strong> <code>POST /api/usuarios/crear?tipo={usuario.tipo}&nombre=...</code><br/>
                    <strong>Factory crea:</strong> {usuario.tipo === 'PYME'
                      ? 'instancia Pyme → acceso inventario, pedidos, reportes propios'
                      : 'instancia Admin → acceso total al sistema'}
                  </div>
                  <button className="btn fw-bold w-100 text-white"
                          style={{ background: '#6f42c1' }}
                          onClick={handleUsuario}
                          disabled={!usuario.nombre}>
                    Crear con Factory Method
                  </button>
                  <Respuesta data={res.usuarios} error={err.usuarios} loading={loading.usuarios}/>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* INTEGRACIONES */}
        {activeTab === 'integraciones' && (
          <div className="row justify-content-center">
            <div className="col-md-8">
              <div className="card shadow border-0" style={{ borderRadius: 16 }}>
                <div className="card-header fw-bold py-3" style={{ background: '#0dcaf0', borderRadius: '16px 16px 0 0' }}>
                  Sincronizar Stock — Adapter Pattern
                </div>
                <div className="card-body p-4">
                  <p className="text-muted small mb-3">
                    El <code>MarketplaceAdapter</code> estandariza la comunicación con plataformas externas. Cada adaptador transforma los datos de SmartLogix al formato propio de cada API sin modificar el núcleo del sistema.
                  </p>
                  <div className="row g-3 mb-3">
                    <div className="col-sm-6">
                      <label className="form-label fw-semibold small">ID del Producto</label>
                      <input type="number" className="form-control" value={integ.productoId}
                             onChange={e => setInteg(v => ({ ...v, productoId: e.target.value }))} min="1"/>
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label fw-semibold small">Nuevo Stock</label>
                      <input type="number" className="form-control" value={integ.nuevoStock}
                             onChange={e => setInteg(v => ({ ...v, nuevoStock: e.target.value }))} min="0"/>
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold small">Plataforma Destino</label>
                      <div className="d-flex gap-2">
                        {[['ambos','🔄 Ambas plataformas'],['mercadolibre','🛒 MercadoLibre'],['shopify','🏪 Shopify']].map(([val, lbl]) => (
                          <button key={val}
                            className={`btn flex-fill ${integ.plataforma === val ? '' : 'btn-outline-secondary'}`}
                            style={integ.plataforma === val ? { background: '#0dcaf0', border: 'none', fontWeight: 600 } : {}}
                            onClick={() => setInteg(v => ({ ...v, plataforma: val }))}>
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="alert alert-light border small mb-3">
                    <strong>Endpoint:</strong> <code>POST /api/integraciones/sincronizar</code><br/>
                    <strong>Adapter transforma:</strong> formato SmartLogix → formato {integ.plataforma === 'ambos' ? 'MercadoLibre + Shopify' : integ.plataforma}
                  </div>
                  <button className="btn fw-bold w-100"
                          style={{ background: '#0dcaf0' }}
                          onClick={handleInteg}>
                    Sincronizar con Adapter Pattern
                  </button>
                  <Respuesta data={res.integ} error={err.integ} loading={loading.integ}/>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ── Footer ── */}
      <footer className="text-center py-3 small text-muted" style={{ borderTop: '1px solid #dee2e6', marginTop: 40 }}>
        SmartLogix SaaS · Arquitectura de Microservicios · Spring Boot + React · Docker Compose
      </footer>
    </div>
  );
}