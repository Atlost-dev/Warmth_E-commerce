import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import styles from './Auth.module.css';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_PERMITIDOS = /^[\p{L}\p{N}\p{P}\p{S}]+$/u;
const REGEX_MAYUSCULA = /\p{Lu}/u;
const REGEX_MINUSCULA = /\p{Ll}/u;
const REGEX_NUMERO = /\p{N}/u;
const REGEX_SIMBOLO = /[\p{P}\p{S}]/u;

function evaluarPassword(password) {
    return {
        longitud: password.length >= 8 && password.length <= 64,
        mayuscula: REGEX_MAYUSCULA.test(password),
        minuscula: REGEX_MINUSCULA.test(password),
        numero: REGEX_NUMERO.test(password),
        simbolo: REGEX_SIMBOLO.test(password),
        caracteresValidos: password.length === 0 || REGEX_PERMITIDOS.test(password),
    };
}

function unirLista(items) {
    if (items.length <= 1) return items[0] || '';
    return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

export default function Auth() {
    const { estaAutenticado, iniciarSesion, registrar } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const esRegistro = searchParams.get('modo') === 'registro';
    const destino = location.state?.desde || '/';
    // Estado de login
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [verLoginPass, setVerLoginPass] = useState(false);
    // Estado de registro
    const [nombre, setNombre] = useState('');
    const [apellidos, setApellidos] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [telefono, setTelefono] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');
    const [verRegPass, setVerRegPass] = useState(false);
    // Estado de petición y mensajes
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    if (estaAutenticado) {
        return <Navigate to={destino} replace />;
    }
    function cambiarModo(nuevoModo) {
        setError('');
        setMensaje('');
        setSearchParams(nuevoModo === 'registro' ? { modo: 'registro' } : {}, {
            replace: true,
            state: location.state,
        });
    }
    const reglas = evaluarPassword(regPassword);
    const contrasenasCoinciden =
        confirmarPassword.length > 0 && regPassword === confirmarPassword;
    async function manejarLogin(e) {
        e.preventDefault();
        setError('');
        setMensaje('');
        const emailLimpio = loginEmail.trim();
        if (!emailLimpio || !loginPassword) {
            setError('Ingresa tu correo electrónico y contraseña.');
            return;
        }
        if (!REGEX_EMAIL.test(emailLimpio)) {
            setError('Ingresa un correo electrónico válido.');
            return;
        }
        setCargando(true);
        try {
            await iniciarSesion({ email: emailLimpio, password: loginPassword });
            navigate(destino, { replace: true });
        } catch (err) {
            const msg =
                err.response?.data?.mensaje ||
                err.response?.data?.message ||
                (!err.response && err.message) ||
                'No se pudo iniciar sesión. Verifica tu correo y contraseña.';
            setError(msg);
        } finally {
            setCargando(false);
        }
    }
    async function manejarRegistro(e) {
        e.preventDefault();
        setError('');
        setMensaje('');
        const nombreLimpio = nombre.trim();
        const apellidosLimpios = apellidos.trim();
        const emailLimpio = regEmail.trim();
        const telefonoLimpio = telefono.trim();
        if (
            !nombreLimpio ||
            !apellidosLimpios ||
            !emailLimpio ||
            !telefonoLimpio ||
            !regPassword ||
            !confirmarPassword
        ) {
            setError('Completa todos los campos obligatorios.');
            return;
        }
        if (!REGEX_EMAIL.test(emailLimpio)) {
            setError('Ingresa un correo electrónico válido.');
            return;
        }
        if (!reglas.caracteresValidos) {
            setError('La contraseña no puede contener espacios ni caracteres invisibles.');
            return;
        }
        const faltantes = [];
        if (regPassword.length < 8) faltantes.push('al menos 8 caracteres');
        if (regPassword.length > 64) faltantes.push('máximo 64 caracteres');
        if (!reglas.mayuscula) faltantes.push('una mayúscula');
        if (!reglas.minuscula) faltantes.push('una minúscula');
        if (!reglas.numero) faltantes.push('un número');
        if (!reglas.simbolo) faltantes.push('un símbolo');
        if (faltantes.length > 0) {
            setError(`Te falta: ${unirLista(faltantes)}.`);
            return;
        }
        if (regPassword !== confirmarPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }
        setCargando(true);
        try {
            const data = await registrar({
                nombre: nombreLimpio,
                apellidos: apellidosLimpios,
                email: emailLimpio,
                telefono: telefonoLimpio,
                password: regPassword,
                confirmarPassword,
            });
            if (data?.token && data?.usuario) {
                navigate(destino, { replace: true });
            } else {
                setMensaje('Cuenta creada correctamente. Ahora puedes iniciar sesión.');
                setLoginEmail(emailLimpio);
                setSearchParams({}, { replace: true, state: location.state });
            }
        } catch (err) {
            const msg =
                err.response?.data?.mensaje ||
                err.response?.data?.message ||
                'No se pudo crear la cuenta. Intenta de nuevo.';
            setError(msg);
        } finally {
            setCargando(false);
        }
    }
    return (
        <main className={styles.pagina}>
            <aside className={styles.panelMarca}>
                <span className={styles.monograma} aria-hidden="true">
                    W
                </span>
                <div className={styles.marcaTexto}>
                    <p className={styles.lema}>
                        Audífonos, DACs y reproductores Hi-Fi para escuchar cada detalle.
                    </p>
                    <p className={styles.envio}>Envío gratis desde $999 MXN</p>
                </div>
            </aside>
            <section className={styles.panelFormulario}>
                <div className={styles.contenedor}>
                    <div className={styles.selectorModo} role="tablist" aria-label="Autenticación">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={!esRegistro}
                            className={`${styles.tab} ${!esRegistro ? styles.tabActiva : ''}`}
                            onClick={() => cambiarModo('login')}
                        >
                            Iniciar sesión
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={esRegistro}
                            className={`${styles.tab} ${esRegistro ? styles.tabActiva : ''}`}
                            onClick={() => cambiarModo('registro')}
                        >
                            Crear cuenta
                        </button>
                    </div>
                    {error && (
                        <p className={styles.alertaError} role="alert">
                            {error}
                        </p>
                    )}
                    {mensaje && (
                        <p className={styles.alertaExito} role="status">
                            {mensaje}
                        </p>
                    )}
                    {!esRegistro ? (
                        <form className={styles.formulario} onSubmit={manejarLogin} noValidate>
                            <header className={styles.encabezado}>
                                <h1>Inicia sesión</h1>
                                <p>Tu carrito te espera donde lo dejaste.</p>
                            </header>
                            <div className={styles.campo}>
                                <label htmlFor="login-email">Correo electrónico</label>
                                <input
                                    id="login-email"
                                    type="email"
                                    autoComplete="email"
                                    value={loginEmail}
                                    onChange={(e) => setLoginEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className={styles.campo}>
                                <label htmlFor="login-password">Contraseña</label>
                                <div className={styles.inputPassword}>
                                    <input
                                        id="login-password"
                                        type={verLoginPass ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        value={loginPassword}
                                        onChange={(e) => setLoginPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className={styles.botonOjo}
                                        onClick={() => setVerLoginPass((v) => !v)}
                                        aria-label={
                                            verLoginPass
                                                ? 'Ocultar contraseña'
                                                : 'Mostrar contraseña'
                                        }
                                    >
                                        <IconoOjo abierto={verLoginPass} />
                                    </button>
                                </div>
                            </div>
                            <button
                                type="submit"
                                className={styles.botonPrincipal}
                                disabled={cargando}
                            >
                                {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
                            </button>
                            <p className={styles.cambioEnlace}>
                                ¿No tienes cuenta?{' '}
                                <button
                                    type="button"
                                    className={styles.enlaceBoton}
                                    onClick={() => cambiarModo('registro')}
                                >
                                    Crear cuenta
                                </button>
                            </p>
                        </form>
                    ) : (
                        <form className={styles.formulario} onSubmit={manejarRegistro} noValidate>
                            <header className={styles.encabezado}>
                                <h1>Crea tu cuenta</h1>
                                <p>Guarda tu carrito y sigue tus pedidos.</p>
                            </header>
                            <div className={styles.filaDoble}>
                                <div className={styles.campo}>
                                    <label htmlFor="reg-nombre">Nombre</label>
                                    <input
                                        id="reg-nombre"
                                        type="text"
                                        autoComplete="given-name"
                                        value={nombre}
                                        onChange={(e) => setNombre(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className={styles.campo}>
                                    <label htmlFor="reg-apellidos">Apellidos</label>
                                    <input
                                        id="reg-apellidos"
                                        type="text"
                                        autoComplete="family-name"
                                        value={apellidos}
                                        onChange={(e) => setApellidos(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className={styles.campo}>
                                <label htmlFor="reg-email">Correo electrónico</label>
                                <input
                                    id="reg-email"
                                    type="email"
                                    autoComplete="email"
                                    value={regEmail}
                                    onChange={(e) => setRegEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className={styles.campo}>
                                <label htmlFor="reg-telefono">Teléfono</label>
                                <input
                                    id="reg-telefono"
                                    type="tel"
                                    autoComplete="tel"
                                    value={telefono}
                                    onChange={(e) => setTelefono(e.target.value)}
                                    required
                                />
                            </div>
                            <div className={styles.filaDoble}>
                                <div className={styles.campo}>
                                    <label htmlFor="reg-password">Contraseña</label>
                                    <div className={styles.inputPassword}>
                                        <input
                                            id="reg-password"
                                            type={verRegPass ? 'text' : 'password'}
                                            autoComplete="new-password"
                                            value={regPassword}
                                            onChange={(e) => setRegPassword(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className={styles.botonOjo}
                                            onClick={() => setVerRegPass((v) => !v)}
                                            aria-label={
                                                verRegPass
                                                    ? 'Ocultar contraseña'
                                                    : 'Mostrar contraseña'
                                            }
                                        >
                                            <IconoOjo abierto={verRegPass} />
                                        </button>
                                    </div>
                                </div>
                                <div className={styles.campo}>
                                    <label htmlFor="reg-confirmar">Confirmar contraseña</label>
                                    <input
                                        id="reg-confirmar"
                                        type={verRegPass ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        value={confirmarPassword}
                                        onChange={(e) => setConfirmarPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            {confirmarPassword.length > 0 && (
                                <p
                                    className={
                                        contrasenasCoinciden
                                            ? styles.coincideOk
                                            : styles.coincideError
                                    }
                                >
                                    {contrasenasCoinciden
                                        ? 'Las contraseñas coinciden'
                                        : 'Las contraseñas no coinciden'}
                                </p>
                            )}
                            <ul className={styles.listaReglas} aria-label="Requisitos de contraseña">
                                <li className={reglas.longitud ? styles.reglaCumplida : ''}>
                                    <span className={styles.punto} aria-hidden="true" />8 caracteres o más
                                </li>
                                <li className={reglas.mayuscula ? styles.reglaCumplida : ''}>
                                    <span className={styles.punto} aria-hidden="true" />Una mayúscula
                                </li>
                                <li className={reglas.minuscula ? styles.reglaCumplida : ''}>
                                    <span className={styles.punto} aria-hidden="true" />Una minúscula
                                </li>
                                <li className={reglas.numero ? styles.reglaCumplida : ''}>
                                    <span className={styles.punto} aria-hidden="true" />Un número
                                </li>
                                <li className={reglas.simbolo ? styles.reglaCumplida : ''}>
                                    <span className={styles.punto} aria-hidden="true" />Un símbolo (# o !)
                                </li>
                            </ul>
                            <button
                                type="submit"
                                className={styles.botonPrincipal}
                                disabled={cargando}
                            >
                                {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
                            </button>
                            <p className={styles.cambioEnlace}>
                                ¿Ya tienes cuenta?{' '}
                                <button
                                    type="button"
                                    className={styles.enlaceBoton}
                                    onClick={() => cambiarModo('login')}
                                >
                                    Inicia sesión
                                </button>
                            </p>
                        </form>
                    )}
                </div>
            </section>
        </main>
    );
}
function IconoOjo({ abierto }) {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
                d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle
                cx="12"
                cy="12"
                r="2.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
            />
            {abierto && (
                <path
                    d="M4 20 20 4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                />
            )}
        </svg>
    );
}