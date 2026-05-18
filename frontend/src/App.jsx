import { useState, useEffect, Component } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPages from './components/auth/AuthPages';
import Dashboard from './components/dashboard/Dashboard';
import LessonView from './components/lessons/LessonView';
import SheetBank from './components/sheets/SheetBank';
import ProfilePage from './components/progress/ProfilePage';
import AIChat from './components/assistant/AIChat';
import { useProgress } from './hooks/useProgress';
import { C, F } from './utils/theme';

// ErrorBoundary para que un crash en un componente no deje la pantalla en blanco
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Componente crasheó:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh', background: C.bg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 20,
        }}>
          <div style={{
            maxWidth: 480, background: C.card,
            border: `1px solid ${C.red}55`, borderRadius: 14, padding: 28,
          }}>
            <div style={{ fontSize: 30, marginBottom: 10 }}>⚠️</div>
            <div style={{ fontFamily: F.serif, color: C.redBr, fontSize: 18, marginBottom: 8 }}>
              Algo salió mal
            </div>
            <div style={{ fontFamily: F.body, color: C.text, fontSize: 13, lineHeight: 1.7, marginBottom: 16 }}>
              Ocurrió un error inesperado en la aplicación. Puedes recargar la página o volver al inicio.
            </div>
            <div style={{
              background: C.surface, padding: '10px 14px', borderRadius: 8,
              fontFamily: F.mono, fontSize: 11, color: C.muted,
              marginBottom: 16, maxHeight: 100, overflow: 'auto',
            }}>
              {String(this.state.error?.message || this.state.error || 'Error desconocido')}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => window.location.reload()} style={{
                flex: 1, padding: '10px', borderRadius: 8,
                border: `1px solid ${C.gold}`, background: C.gold + '22',
                color: C.gold, cursor: 'pointer', fontFamily: F.serif, fontSize: 13,
              }}>Recargar</button>
              <button onClick={() => {
                this.setState({ hasError: false, error: null });
              }} style={{
                flex: 1, padding: '10px', borderRadius: 8,
                border: `1px solid ${C.border}`, background: 'transparent',
                color: C.muted, cursor: 'pointer', fontFamily: F.body, fontSize: 13,
              }}>Reintentar</button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppInner() {
  const { user, loading } = useAuth();
  const [view, setView] = useState('dashboard');
  const [lesson, setLesson] = useState(null);
  const { reload } = useProgress();

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap';
    document.head.appendChild(link);
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.background = '#070712';
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#070712', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#8888a8', fontFamily: 'Georgia,serif', fontSize: 14 }}>Cargando...</div>
      </div>
    );
  }

  if (!user) return <AuthPages />;

  const lessonContext = lesson ? `Lección: ${lesson.title}. ${lesson.ai_context || ''}` : '';

  return (
    <>
      {view === 'lesson' && lesson && (
        <LessonView lesson={lesson} onBack={() => { setView('dashboard'); reload(); }} />
      )}
      {view === 'sheets' && <SheetBank onBack={() => setView('dashboard')} />}
      {view === 'profile' && <ProfilePage onBack={() => setView('dashboard')} />}
      {view === 'dashboard' && <Dashboard setView={setView} setLesson={setLesson} />}
      <AIChat lessonContext={lessonContext} />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </ErrorBoundary>
  );
}