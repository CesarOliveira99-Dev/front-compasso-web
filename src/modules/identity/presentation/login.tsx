'use client';
import { IdentityInput } from './identity-input';
import { ReferralCodeField } from './referral-code-field';
import { Brand } from '@/modules/shared/presentation/brand';
import { api } from '@/modules/shared/infrastructure/api';
import { Field } from '@/modules/shared/presentation/ui';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CircleHelp,
  Leaf,
  LoaderCircle,
  Sparkles,
} from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { GoogleButton } from './google-button';
import type { StoreSummary } from '@/modules/shared/domain/models';
import {
  BusinessAddressFields,
  addressFromForm,
} from '@/modules/shared/presentation/business-address-fields';
import { PasswordField } from './password-field';
import { GoogleOnboarding, type GoogleOnboardingData } from './google-onboarding';
export function Login({ onLogin,signupMode }: { onLogin: () => Promise<void>;signupMode?:"solo"|"store"|"customer" }) {
  const [loginStores, setLoginStores] = useState<StoreSummary[]>([]);
  const [registrationKey] = useState(() => crypto.randomUUID());
  const [register, setRegister] = useState(!!signupMode);
  const [role, setRole] = useState(signupMode && signupMode !== 'customer' ? 'admin' : 'customer');
  const [workspaceMode, setWorkspaceMode] = useState(signupMode === 'solo' ? 'solo' : 'store');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [onboarding, setOnboarding] = useState<GoogleOnboardingData | null>(null);
  const pendingCredentials = useRef<{ email: string; password: string } | null>(null);
  async function selectStore(slug: string) {
    if (!pendingCredentials.current) return;
    setBusy(true);
    setError('');
    try {
      await api('auth/login', 'POST', {
        ...pendingCredentials.current,
        slug,
      });
      pendingCredentials.current = null;
      await onLogin();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível abrir este espaço.');
    } finally {
      setBusy(false);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (register && form.get('password') !== form.get('confirmPassword')) {
      setError('As senhas não coincidem. Digite a mesma senha nos dois campos.');
      (event.currentTarget.elements.namedItem('confirmPassword') as HTMLInputElement)?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = await api<{ status?: string; stores?: StoreSummary[] }>(
        register ? 'auth/register' : 'auth/login',
        'POST',
        {
          ...Object.fromEntries(form),
          role, workspaceMode,
          ...(register ? { idempotencyKey: registrationKey } : {}),
          ...(register && role === 'admin' && workspaceMode !== 'solo' ? { address: addressFromForm(form) } : {}),
        },
      );
      if (result.status === 'store_selection_required') {
        pendingCredentials.current = { email: String(form.get('email')), password: String(form.get('password')) };
        setLoginStores(result.stores || []);
        return;
      }
      await onLogin();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível entrar.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <section className="login-story">
        <a className="brand" href="/">
          <Brand />
        </a>
        <div className="login-story-content">
          <span className="pill light">
            <Sparkles size={14} /> MAIS ESPAÇO PARA O QUE IMPORTA
          </span>
          <h1>
            Seu negócio.
            <br />
            Seu tempo.
            <br />
            <em>Seu compasso.</em>
          </h1>
          <p>
            Uma rotina mais leve começa com tudo no lugar. Cuide dos seus clientes. A gente cuida da
            organização.
          </p>
          <div className="story-checks">
            <span>
              <Check size={17} /> Agenda sem complicação
            </span>
            <span>
              <Check size={17} /> Clientes sempre por perto
            </span>
            <span>
              <Check size={17} /> Clareza para crescer
            </span>
          </div>
        </div>
        <div className="login-preview">
          <span className="preview-symbol">
            <CalendarDays size={24} />
          </span>
          <div>
            <strong>Seu próximo passo, organizado.</strong>
            <p>Um lugar para cada cuidado.</p>
          </div>
          <span className="preview-check">
            <Check size={19} />
          </span>
        </div>
        <div className="botanical">
          <i />
          <i />
          <i />
          <i />
        </div>
        <small className="story-footer">FEITO PARA NEGÓCIOS QUE CUIDAM DE PESSOAS.</small>
      </section>
      <section className="login-form-section">
        <div className={`login-form ${loginStores.length > 0 ? 'has-space-selection' : ''}`} style={loginStores.length > 0 ? { maxWidth: 470 } : undefined}>
          {loginStores.length > 0 ? (
            <div className="login-space-selection" style={{ display: 'grid', gap: 0 }}>
              <span className="eyebrow" style={{ marginBottom: 16, fontSize: ".625rem", letterSpacing: '0.14em' }}>LOGIN CONFIRMADO</span>
              <h2 style={{ margin: 0, fontSize: 'clamp(1.75rem, 3vw, 2.125rem)', lineHeight: 1.2 }}>Selecione o espaço</h2>
              <p style={{ margin: '14px 0 0', lineHeight: 1.6 }}>Escolha o espaço que deseja abrir.</p>
              <div className="workspace-choices" style={{ display: 'grid', gap: 18, marginTop: 32 }}>
                {loginStores.map((store) => (
                  <button className="workspace-choice" type="button" key={store.slug} disabled={busy} onClick={() => void selectStore(store.slug)}>
                    <span><strong>{store.workspaceMode === 'solo' ? 'Minha agenda Solo' : 'Minha empresa'}</strong><small>{store.businessName}{store.city ? ` · ${store.city}/${store.state}` : ''}</small></span>
                    <span className="login-space-action" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexShrink: 0, whiteSpace: 'nowrap' }}>Acessar <ArrowRight size={16} /></span>
                  </button>
                ))}
              </div>
              {error && <p className="error-message" role="alert">{error}</p>}
              <button type="button" className="text-button" style={{ justifySelf: 'start', marginTop: 28, minHeight: 40 }} onClick={() => { pendingCredentials.current = null; setLoginStores([]); setError(''); }}>Voltar ao login</button>
            </div>
          ) : onboarding ? (
            <GoogleOnboarding
              data={onboarding}
              initialMode={role === "admin" ? workspaceMode as "solo"|"store" : "customer"}
              onLogin={onLogin}
              onBack={() => {
                setOnboarding(null);
                setError('');
              }}
            />
          ) : (
            <>
              <span className="eyebrow">BEM-VINDO AO SEU ESPAÇO</span>
              <h2>{register ? 'Vamos começar?' : 'Bom ter você aqui.'}</h2>
              <p>
                {register
                  ? 'Crie sua conta e encontre seu ritmo.'
                  : 'Entre para acompanhar o que vem pela frente.'}
              </p>
              {!register && <div className="login-workspace-choices"><button type="button" className="button secondary" onClick={()=>{setRegister(true);setRole('admin');setWorkspaceMode('solo');}}>Quero minha agenda individual</button><small>Compasso Solo: agenda privada, só sua. R$15/mês ou R$110/ano.</small></div>}
              <form onSubmit={submit}>
                {register && (
                  <>
                    <Field label="Tipo de conta">
                      <select name="role" value={workspaceMode === 'solo' && role === 'admin' ? 'solo' : role} onChange={(e) => {setRole(e.target.value === 'solo' ? 'admin' : e.target.value);setWorkspaceMode(e.target.value === 'solo' ? 'solo' : 'store');}}>
                        <option value="customer">Sou cliente</option>
                        <option value="admin">Quero administrar meu negócio</option><option value="solo">Quero minha agenda individual</option>
                      </select>
                    </Field>
                    <Field label="Seu nome">
                      <IdentityInput kind="name" name="name" required autoComplete="name" placeholder="Como podemos chamar você?" />
                    </Field>
                    <Field label="Telefone">
                      <IdentityInput kind="phone" name="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="(18) 99999-9999" />
                    </Field>
                    {role === 'admin' && workspaceMode !== 'solo' && (
                      <>
                        <Field label="Nome do negócio">
                          <IdentityInput kind="businessName" name="businessName" required placeholder="O nome do seu espaço" />
                        </Field>
                        {workspaceMode !== 'solo' && <BusinessAddressFields />}
                      </>
                    )}
                  </>
                )}
                <Field label="E-mail">
                  <IdentityInput kind="email" name="email" type="email" required autoComplete="email" placeholder="voce@exemplo.com" />
                </Field>
                <PasswordField
                  key={register ? 'new-password' : 'login-password'}
                  register={register}
                />
                {register && <PasswordField confirm register />}
                {register && role === 'admin' && <ReferralCodeField />}
                {register && role === 'customer' && (
                  <p className="form-note">Sua conta vale para todos os estabelecimentos. Escolha onde agendar depois.</p>
                )}
        {register && role === 'admin' && <p className="form-note">{workspaceMode === 'solo' ? 'Sua agenda' : 'Sua loja'} começa com 14 dias grátis, sem cartão obrigatório e sem cobrança automática ao final. Clientes não pagam assinatura.</p>}
                {error && (
                  <p className="error-message" role="alert">
                    {error}
                  </p>
                )}
                <button className="button primary full" disabled={busy}>
                  {busy ? (
                    <LoaderCircle size={18} className="spin" />
                  ) : (
                    <>
                      {register ? 'Criar minha conta' : 'Entrar no meu espaço'}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
              <GoogleButton
                separator
                key={register ? 'register' : 'login'}
                getInput={() => ({ mode: 'login' })}
                onSuccess={async (result) => {
                  setError('');
                  if ('status' in result && result.status === 'onboarding_required')
                    setOnboarding(result);
                  else await onLogin();
                }}
                onError={setError}
              />
              <nav className="login-help-links" aria-label="Ajuda e estabelecimentos">
                <a href="/conta">Esqueci minha senha</a>
                <a href="/descobrir">Descobrir estabelecimentos</a>
              </nav>
              <p className="login-switch">
                {register ? 'Já tem uma conta?' : 'Primeira vez por aqui?'}{' '}
                <button
                  onClick={() => {
                    setRegister(!register);
                    setLoginStores([]);
                    setError('');
                  }}
                >
                  {register ? 'Entre aqui' : 'Crie sua conta'}
                </button>
              </p>
            </>
          )}
          <div className="login-bottom">
            <CircleHelp size={15} />
            Cada cuidado começa com uma boa conexão.
          </div>
        </div>
      </section>
    </main>
  );
}
