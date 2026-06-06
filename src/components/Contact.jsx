import { useState } from 'react';
import { toast } from 'sonner';
import { useReveal } from '../hooks/useReveal';

// Set VITE_CONTACT_MOCK=true in .env.local to skip the real network call
// and simulate a successful submission — useful for local UI testing.
const CONTACT_MOCK = import.meta.env.VITE_CONTACT_MOCK === 'true';

const INITIAL_FORM = { name: '', email: '', subject: '', message: '' };
const INITIAL_ERRORS = { name: '', email: '', subject: '', message: '' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(data) {
    const errors = { ...INITIAL_ERRORS };
    if (!data.name.trim())           errors.name    = 'El nombre es obligatorio.';
    if (!data.email.trim())          errors.email   = 'El correo es obligatorio.';
    else if (!EMAIL_RE.test(data.email.trim()))
                                     errors.email   = 'Ingresa un correo válido.';
    if (!data.subject.trim())        errors.subject = 'El asunto es obligatorio.';
    if (!data.message.trim())        errors.message = 'El mensaje no puede estar vacío.';
    return errors;
}

const hasErrors = (errors) => Object.values(errors).some(Boolean);

const socials = [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/wefe-digital', icon: 'M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95v5.66H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z' },
    { label: 'Instagram', href: 'https://www.instagram.com/wefe.developers', icon: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z' },
];

const Contact = () => {
    const { ref, isVisible } = useReveal();
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [errors, setErrors]     = useState(INITIAL_ERRORS);
    const [touched, setTouched]   = useState(INITIAL_ERRORS); // tracks dirty fields
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear the error for this field as soon as the user edits it
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched((prev) => ({ ...prev, [name]: true }));
        // Validate on blur so the user gets feedback when leaving a field
        const fieldErrors = validate(formData);
        setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Mark all fields as touched and run full validation
        setTouched({ name: true, email: true, subject: true, message: true });
        const fieldErrors = validate(formData);
        setErrors(fieldErrors);
        if (hasErrors(fieldErrors)) return;

        setIsLoading(true);

        // Mock mode: skip the network call, simulate a 1.2 s round-trip.
        if (CONTACT_MOCK) {
            await new Promise((r) => setTimeout(r, 1200));
            toast.success('¡Mensaje enviado! Te respondemos en menos de 24 horas.');
            setFormData(INITIAL_FORM);
            setErrors(INITIAL_ERRORS);
            setTouched(INITIAL_ERRORS);
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error(`Error ${res.status}`);

            toast.success('¡Mensaje enviado! Te respondemos en menos de 24 horas.');
            setFormData(INITIAL_FORM);
            setErrors(INITIAL_ERRORS);
            setTouched(INITIAL_ERRORS);
        } catch (err) {
            toast.error(err.message || 'No se pudo enviar el mensaje, intenta nuevamente.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section
            id="contacto"
            className={`contact section reveal${isVisible ? ' is-visible' : ''}`}
            ref={ref}
        >
            <div className="container">
                <div className="grid-12">
                    <div className="contact-info col-span-5">
                        <div className="section-heading">
                            <span className="eyebrow">Contacto</span>
                            <h2>Hablemos de tu próximo proyecto.</h2>
                        </div>
                        <h3>Email</h3>
                        <p>
                            <a href="mailto:wefe.info@gmail.com">wefe.info@gmail.com</a>
                        </p>
                        <h3>Ubicación</h3>
                        <p>Remoto · LATAM</p>
                        <h3>Redes</h3>
                        <nav className="social-media" aria-label="Redes sociales">
                            {socials.map((s) => (
                                <a
                                    key={s.label}
                                    href={s.href}
                                    aria-label={s.label}
                                    {...(s.href.startsWith('http')
                                        ? { target: '_blank', rel: 'noopener noreferrer' }
                                        : {})}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                        <path d={s.icon} />
                                    </svg>
                                </a>
                            ))}
                        </nav>
                    </div>

                    <form className="contact-form col-span-7" onSubmit={handleSubmit} noValidate>
                        {/* Honeypot anti-spam */}
                        <input type="text" name="_honey" tabIndex="-1" autoComplete="off" className="honeypot" aria-hidden="true" />

                        <label className="sr-only" htmlFor="contact-name">Nombre</label>
                        <input
                            id="contact-name"
                            type="text"
                            name="name"
                            placeholder="Nombre"
                            autoComplete="name"
                            value={formData.name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={!!errors.name}
                            aria-describedby={errors.name ? 'err-name' : undefined}
                            className={errors.name ? 'input-error' : ''}
                        />
                        {errors.name && <p id="err-name" className="field-error" role="alert">{errors.name}</p>}

                        <label className="sr-only" htmlFor="contact-email">Correo electrónico</label>
                        <input
                            id="contact-email"
                            type="email"
                            name="email"
                            placeholder="Correo electrónico"
                            autoComplete="email"
                            value={formData.email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={!!errors.email}
                            aria-describedby={errors.email ? 'err-email' : undefined}
                            className={errors.email ? 'input-error' : ''}
                        />
                        {errors.email && <p id="err-email" className="field-error" role="alert">{errors.email}</p>}

                        <label className="sr-only" htmlFor="contact-subject">Asunto</label>
                        <input
                            id="contact-subject"
                            type="text"
                            name="subject"
                            placeholder="Asunto"
                            value={formData.subject}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={!!errors.subject}
                            aria-describedby={errors.subject ? 'err-subject' : undefined}
                            className={errors.subject ? 'input-error' : ''}
                        />
                        {errors.subject && <p id="err-subject" className="field-error" role="alert">{errors.subject}</p>}

                        <label className="sr-only" htmlFor="contact-message">Cuéntanos sobre tu proyecto</label>
                        <textarea
                            id="contact-message"
                            name="message"
                            placeholder="Cuéntanos: qué necesitas, idea de timeline y rango de presupuesto."
                            rows="6"
                            value={formData.message}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={!!errors.message}
                            aria-describedby={errors.message ? 'err-message' : undefined}
                            className={errors.message ? 'input-error' : ''}
                        />
                        {errors.message && <p id="err-message" className="field-error" role="alert">{errors.message}</p>}

                        <button type="submit" className="btn-primary" disabled={isLoading}>
                            {isLoading ? 'Enviando…' : 'Enviar mensaje'}
                            {!isLoading && <span aria-hidden="true">→</span>}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
};

export default Contact;
