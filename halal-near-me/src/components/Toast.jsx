import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import '../styles/Toast.css'

// shows the message from the context at the bottom of the screen, it hides itself after a few seconds:
function Toast(){
    const { toast, hideToast } = useApp()

    // nothing to show so render nothing:
    if(!toast) return null

    return(
        // key makes the animation replay when a new message comes in:
        <div key={toast.id} className={`toast toast--${toast.type}`} role="status" aria-live="polite">
            {/* small svg icon so it matches the rest of the site, no emojis: */}
            <svg className="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                {toast.type === 'success' && <polyline points="20 6 9 17 4 12"/>}
                {toast.type === 'error' && <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>}
                {toast.type === 'info' && <><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></>}
            </svg>
            <span>{toast.message}</span>
            {/* optional link on the right, for example view saved after saving something: */}
            {toast.action && (
                <Link to={toast.action.to} className="toast__action" onClick={hideToast}>
                    {toast.action.label}
                </Link>
            )}
        </div>
    )
}

export default Toast
