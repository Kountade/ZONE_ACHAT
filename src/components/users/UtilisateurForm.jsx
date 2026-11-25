// src/components/users/UtilisateurForm.jsx
// Formulaire utilisateur — design inspiré de EntrepotForm

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Save, Loader2, AlertCircle, CheckCircle,
  User, Mail, Phone, MapPin, Calendar, Shield, Lock,
  Eye, EyeOff, Check, UserPlus, UserCog, Trash2,
  BadgeCheck, Info, AtSign, ShieldCheck, Briefcase,
  Calculator, Package, Wallet, Truck, UserCheck, Users, Power
} from 'lucide-react';
import AxiosInstance from '../AxiosInstance';

// ============================================================
// Rôles (CustomUser.ROLE_CHOICES)
// ============================================================
const ROLES = [
  { value: 'admin',        label: 'Administrateur', description: 'Accès total au système',    icon: ShieldCheck, color: 'text-error' },
  { value: 'gestionnaire', label: 'Gestionnaire',   description: 'Gestion opérationnelle',    icon: Briefcase,   color: 'text-primary' },
  { value: 'comptable',    label: 'Comptable',      description: 'Finances et comptabilité',  icon: Calculator,  color: 'text-info' },
  { value: 'magasinier',   label: 'Magasinier',     description: 'Gestion des stocks',        icon: Package,     color: 'text-warning' },
  { value: 'caissier',     label: 'Caissier',       description: 'Encaissements et caisse',   icon: Wallet,      color: 'text-success' },
  { value: 'livreur',      label: 'Livreur',        description: 'Livraisons clients',        icon: Truck,       color: 'text-secondary' },
  { value: 'vendeur',      label: 'Vendeur',        description: 'Ventes et encaissement',    icon: UserCheck,   color: 'text-accent' },
  { value: 'client',       label: 'Client',         description: 'Espace client',             icon: Users,       color: 'text-base-content/60' },
];

const NON_ID = ['nouveau', 'new', 'creer', 'ajouter', 'create'];

const EMPTY_FORM = {
  email: '', username: '', password: '', password_confirm: '',
  first_name: '', last_name: '', role: 'vendeur',
  phone_number: '', address: '', birthday: '', is_active: true,
};

const UtilisateurForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const estEdition =
    Boolean(id) && !NON_ID.includes(String(id).toLowerCase()) && !isNaN(Number(id));

  const [chargement, setChargement]               = useState(false);
  const [chargementInitial, setChargementInitial] = useState(estEdition);
  const [erreur, setErreur]                       = useState(null);
  const [succes, setSucces]                       = useState(false);
  const [errors, setErrors]                       = useState({});
  const [showDeleteModal, setShowDeleteModal]     = useState(false);
  const [showPassword, setShowPassword]           = useState(false);

  const [formData, setFormData] = useState(EMPTY_FORM);

  // ── Initiales pour l'avatar
  const initials = useMemo(() => {
    const f = formData.first_name?.trim()?.[0] || '';
    const l = formData.last_name?.trim()?.[0]  || '';
    return (f + l).toUpperCase() || formData.email?.[0]?.toUpperCase() || '?';
  }, [formData.first_name, formData.last_name, formData.email]);

  // ── Force du mot de passe
  const passwordStrength = useMemo(() => {
    const p = formData.password;
    if (!p) return null;
    let score = 0;
    if (p.length >= 8)          score++;
    if (p.length >= 12)         score++;
    if (/[A-Z]/.test(p))        score++;
    if (/[0-9]/.test(p))        score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 2) return { level: 'Faible', color: 'bg-error',   text: 'text-error',   percent: 33 };
    if (score <= 3) return { level: 'Moyen',  color: 'bg-warning', text: 'text-warning', percent: 66 };
    return             { level: 'Fort',   color: 'bg-success', text: 'text-success', percent: 100 };
  }, [formData.password]);

  // ── Rôle sélectionné
  const roleInfo = ROLES.find(r => r.value === formData.role) || ROLES[6];
  const RoleIcon = roleInfo.icon;

  // ============================================================
  // CHARGEMENT INITIAL
  // ============================================================
  useEffect(() => {
    if (!estEdition) return;
    const loadUser = async () => {
      try {
        const { data } = await AxiosInstance.get(`/users/${id}/`);
        setFormData({
          ...EMPTY_FORM,
          email:        data.email        || '',
          username:     data.username     || '',
          first_name:   data.first_name   || '',
          last_name:    data.last_name    || '',
          role:         data.role         || 'vendeur',
          phone_number: data.phone_number || '',
          address:      data.address      || '',
          birthday:     data.birthday     || '',
          is_active:    data.is_active ?? true,
        });
      } catch {
        setErreur("Impossible de charger l'utilisateur");
      } finally {
        setChargementInitial(false);
      }
    };
    loadUser();
  }, [id, estEdition]);

  // ============================================================
  // HANDLERS
  // ============================================================
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = "L'email est requis";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email invalide';

    if (!estEdition || formData.password) {
      if (formData.password.length < 8) newErrors.password = 'Minimum 8 caractères';
      if (formData.password !== formData.password_confirm) newErrors.password_confirm = 'Ne correspond pas';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ============================================================
  // SUBMIT
  // ============================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      setErreur('Veuillez corriger les champs en rouge');
      return;
    }
    setChargement(true);
    setErreur(null);
    try {
      const payload = { ...formData };
      if (estEdition && !payload.password) delete payload.password;
      delete payload.password_confirm;

      if (estEdition) {
        await AxiosInstance.patch(`/users/${id}/`, payload);
      } else {
        await AxiosInstance.post('/users/', payload);
      }
      setSucces(true);
      setTimeout(() => navigate('/utilisateurs'), 1200);
    } catch (err) {
      if (err.response?.data) {
        setErrors(err.response.data);
        const list = Object.values(err.response.data).flat();
        setErreur(list.join(', '));
      } else {
        setErreur("Erreur lors de l'enregistrement");
      }
    } finally {
      setChargement(false);
    }
  };

  // ============================================================
  // DELETE
  // ============================================================
  const handleDelete = async () => {
    try {
      await AxiosInstance.delete(`/users/${id}/`);
      setSucces(true);
      setTimeout(() => navigate('/utilisateurs'), 1200);
    } catch {
      setErreur('Erreur lors de la suppression');
    }
    setShowDeleteModal(false);
  };

  // ============================================================
  // LOADING
  // ============================================================
  if (chargementInitial) {
    return (
      <div className="flex items-center justify-center py-20 w-full">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-3" />
          <p className="text-sm text-base-content/60">Chargement du formulaire...</p>
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="w-full min-h-screen bg-base-200/40 pb-24">
      {/* ═══════════ EN-TÊTE STICKY ═══════════ */}
      <div className="w-full sticky top-0 z-20 bg-base-100 border-b border-base-300 shadow-sm">
        <div className="flex items-center gap-4 px-6 py-3">
          <button
            onClick={() => navigate('/utilisateurs')}
            className="btn btn-ghost btn-sm btn-circle"
            type="button"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-base-content/50 uppercase mb-0.5">
              Utilisateurs / <span className="text-primary">{estEdition ? 'Édition' : 'Création'}</span>
            </div>
            <h1 className="text-xl font-bold flex items-center gap-2 truncate">
              {estEdition
                ? <><UserCog className="w-5 h-5 text-primary" /> Modifier l'utilisateur</>
                : <><UserPlus className="w-5 h-5 text-primary" /> Nouvel utilisateur</>}
            </h1>
          </div>
          {estEdition && (
            <button
              onClick={() => setShowDeleteModal(true)}
              className="btn btn-error btn-sm gap-2"
              type="button"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Supprimer</span>
            </button>
          )}
        </div>
      </div>

      {/* ═══════════ ALERTES ═══════════ */}
      {succes && (
        <div className="w-full alert alert-success rounded-none py-2">
          <CheckCircle className="w-5 h-5" />
          <span>Utilisateur {estEdition ? 'modifié' : 'créé'} avec succès !</span>
        </div>
      )}
      {erreur && (
        <div className="w-full alert alert-error rounded-none py-2">
          <AlertCircle className="w-5 h-5" />
          <span>{erreur}</span>
        </div>
      )}

      {/* ═══════════ MODAL SUPPRESSION ═══════════ */}
      {showDeleteModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md p-0 overflow-hidden">
            <div className="bg-error/10 p-4 text-center">
              <div className="w-16 h-16 rounded-full bg-error/20 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-8 h-8 text-error" />
              </div>
              <h3 className="text-xl font-bold text-error">Confirmer la suppression</h3>
            </div>
            <div className="p-6 text-center">
              <p className="text-base-content/70">Voulez-vous vraiment supprimer cet utilisateur ?</p>
              <p className="font-semibold text-error mt-2">
                {formData.first_name} {formData.last_name} ({formData.email})
              </p>
            </div>
            <div className="flex gap-3 p-4 bg-base-200/40">
              <button
                type="button"
                className="btn btn-ghost flex-1"
                onClick={() => setShowDeleteModal(false)}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn btn-error flex-1 gap-2"
                onClick={handleDelete}
              >
                <Trash2 className="w-4 h-4" /> Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════ FORMULAIRE ═══════════ */}
      <form onSubmit={handleSubmit}>
        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">

          {/* ═══════════ COLONNE PRINCIPALE (2/3) ═══════════ */}
          <div className="lg:col-span-2 space-y-6">

            {/* ── SECTION 1 : Identité ── */}
            <div className="card bg-base-100 shadow-sm border border-base-300">
              <div className="card-body p-0">
                <div className="px-5 py-3 border-b bg-base-200/30 flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold text-sm">Identité</h2>
                </div>
                <div className="p-5 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="form-control w-full">
                      <label className="label py-0 pb-1.5">
                        <span className="label-text text-sm font-medium">Prénom</span>
                      </label>
                      <input
                        type="text"
                        name="first_name"
                        className={`input input-bordered w-full ${errors.first_name ? 'input-error' : ''}`}
                        value={formData.first_name}
                        onChange={handleChange}
                        maxLength="100"
                        placeholder="Ex : Jean"
                      />
                      {errors.first_name && <span className="text-error text-xs mt-1">{errors.first_name}</span>}
                    </div>
                    <div className="form-control w-full">
                      <label className="label py-0 pb-1.5">
                        <span className="label-text text-sm font-medium">Nom</span>
                      </label>
                      <input
                        type="text"
                        name="last_name"
                        className={`input input-bordered w-full ${errors.last_name ? 'input-error' : ''}`}
                        value={formData.last_name}
                        onChange={handleChange}
                        maxLength="100"
                        placeholder="Ex : Dupont"
                      />
                      {errors.last_name && <span className="text-error text-xs mt-1">{errors.last_name}</span>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="form-control w-full">
                      <label className="label py-0 pb-1.5">
                        <span className="label-text text-sm font-medium">
                          <AtSign className="w-3 h-3 mr-1 inline" /> Nom d'utilisateur
                        </span>
                      </label>
                      <input
                        type="text"
                        name="username"
                        className={`input input-bordered w-full font-mono ${errors.username ? 'input-error' : ''}`}
                        value={formData.username}
                        onChange={handleChange}
                        maxLength="50"
                        placeholder="Ex : jdupont"
                      />
                      {errors.username && <span className="text-error text-xs mt-1">{errors.username}</span>}
                    </div>
                    <div className="form-control w-full">
                      <label className="label py-0 pb-1.5">
                        <span className="label-text text-sm font-medium">
                          <Calendar className="w-3 h-3 mr-1 inline" /> Date de naissance
                        </span>
                      </label>
                      <input
                        type="date"
                        name="birthday"
                        className={`input input-bordered w-full ${errors.birthday ? 'input-error' : ''}`}
                        value={formData.birthday}
                        onChange={handleChange}
                      />
                      {errors.birthday && <span className="text-error text-xs mt-1">{errors.birthday}</span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── SECTION 2 : Coordonnées ── */}
            <div className="card bg-base-100 shadow-sm border border-base-300">
              <div className="card-body p-0">
                <div className="px-5 py-3 border-b bg-base-200/30 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold text-sm">Coordonnées</h2>
                </div>
                <div className="p-5 space-y-5">
                  <div className="form-control w-full">
                    <label className="label py-0 pb-1.5">
                      <span className="label-text text-sm font-medium">
                        Email <span className="text-error">*</span>
                      </span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                      <input
                        type="email"
                        name="email"
                        className={`input input-bordered w-full pl-10 ${errors.email ? 'input-error' : ''}`}
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="jean.dupont@exemple.com"
                      />
                    </div>
                    {errors.email && <span className="text-error text-xs mt-1">{errors.email}</span>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="form-control w-full">
                      <label className="label py-0 pb-1.5">
                        <span className="label-text text-sm font-medium">Téléphone</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
                        <input
                          type="text"
                          name="phone_number"
                          className={`input input-bordered w-full pl-10 font-mono ${errors.phone_number ? 'input-error' : ''}`}
                          value={formData.phone_number}
                          onChange={handleChange}
                          maxLength="20"
                          placeholder="+221 77 123 45 67"
                        />
                      </div>
                      {errors.phone_number && <span className="text-error text-xs mt-1">{errors.phone_number}</span>}
                    </div>
                    <div className="form-control w-full">
                      <label className="label py-0 pb-1.5">
                        <span className="label-text text-sm font-medium">
                          <MapPin className="w-3 h-3 mr-1 inline" /> Adresse
                        </span>
                      </label>
                      <input
                        type="text"
                        name="address"
                        className={`input input-bordered w-full ${errors.address ? 'input-error' : ''}`}
                        value={formData.address}
                        onChange={handleChange}
                        maxLength="200"
                        placeholder="Rue, ville, pays"
                      />
                      {errors.address && <span className="text-error text-xs mt-1">{errors.address}</span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── SECTION 3 : Rôle ── */}
            <div className="card bg-base-100 shadow-sm border border-base-300">
              <div className="card-body p-0">
                <div className="px-5 py-3 border-b bg-base-200/30 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold text-sm">Rôle</h2>
                </div>
                <div className="p-5 space-y-5">
                  <div className="form-control w-full">
                    <label className="label py-0 pb-1.5">
                      <span className="label-text text-sm font-medium">
                        Rôle <span className="text-error">*</span>
                      </span>
                    </label>
                    <select
                      name="role"
                      className={`select select-bordered w-full ${errors.role ? 'select-error' : ''}`}
                      value={formData.role}
                      onChange={handleChange}
                    >
                      {ROLES.map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                    {errors.role && <span className="text-error text-xs mt-1">{errors.role}</span>}
                  </div>

                  {/* Aperçu rôle */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-base-200/50 border border-base-300">
                    <div className="p-2 rounded-lg bg-base-100">
                      <RoleIcon className={`w-5 h-5 ${roleInfo.color}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{roleInfo.label}</p>
                      <p className="text-xs text-base-content/60">{roleInfo.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── SECTION 4 : Sécurité ── */}
            <div className="card bg-base-100 shadow-sm border border-base-300">
              <div className="card-body p-0">
                <div className="px-5 py-3 border-b bg-base-200/30 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold text-sm">Sécurité</h2>
                </div>
                <div className="p-5 space-y-5">
                  {estEdition && (
                    <div className="alert alert-info py-2">
                      <Info className="w-4 h-4" />
                      <span className="text-xs">Laissez les champs vides pour conserver le mot de passe actuel</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="form-control w-full">
                      <label className="label py-0 pb-1.5">
                        <span className="label-text text-sm font-medium">
                          Mot de passe {!estEdition && <span className="text-error">*</span>}
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          className={`input input-bordered w-full pr-10 ${errors.password ? 'input-error' : ''}`}
                          value={formData.password}
                          onChange={handleChange}
                          required={!estEdition}
                          placeholder={estEdition ? 'Nouveau mot de passe' : 'Minimum 8 caractères'}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(v => !v)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 btn btn-ghost btn-xs btn-circle"
                          tabIndex={-1}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {errors.password && <span className="text-error text-xs mt-1">{errors.password}</span>}
                      {passwordStrength && (
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 h-1.5 bg-base-300 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${passwordStrength.color} transition-all`}
                              style={{ width: `${passwordStrength.percent}%` }}
                            />
                          </div>
                          <span className={`text-xs font-medium ${passwordStrength.text}`}>
                            {passwordStrength.level}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="form-control w-full">
                      <label className="label py-0 pb-1.5">
                        <span className="label-text text-sm font-medium">
                          Confirmer {!estEdition && <span className="text-error">*</span>}
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password_confirm"
                          className={`input input-bordered w-full pr-10 ${errors.password_confirm ? 'input-error' : ''}`}
                          value={formData.password_confirm}
                          onChange={handleChange}
                          required={!estEdition}
                          placeholder="Retapez le mot de passe"
                        />
                        {formData.password_confirm && formData.password === formData.password_confirm && (
                          <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-success" />
                        )}
                      </div>
                      {errors.password_confirm && <span className="text-error text-xs mt-1">{errors.password_confirm}</span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── SECTION 5 : Statut ── */}
            <div className="card bg-base-100 shadow-sm border border-base-300">
              <div className="card-body p-0">
                <div className="px-5 py-3 border-b bg-base-200/30 flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4 text-primary" />
                  <h2 className="font-semibold text-sm">Statut</h2>
                </div>
                <div className="p-5">
                  <label className="label cursor-pointer justify-start gap-3 py-1">
                    <input
                      type="checkbox"
                      name="is_active"
                      className="toggle toggle-primary"
                      checked={formData.is_active}
                      onChange={handleChange}
                    />
                    <span className="label-text text-sm font-medium flex items-center gap-2">
                      <Power className="w-4 h-4 text-primary" />
                      {formData.is_active ? 'Compte actif' : 'Compte inactif'}
                    </span>
                  </label>
                  <span className="text-xs text-base-content/40 mt-1 ml-1">
                    {formData.is_active
                      ? "L'utilisateur peut se connecter"
                      : "L'utilisateur ne peut pas se connecter"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ═══════════ COLONNE APERÇU (1/3) ═══════════ */}
          <div className="lg:col-span-1 space-y-6">

            {/* Carte aperçu */}
            <div className="card bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 shadow-sm">
              <div className="card-body">
                <div className="flex items-center gap-2 mb-3">
                  <Eye className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm">Aperçu</h3>
                </div>
                <div className="bg-base-100 rounded-xl p-4 border border-base-300">
                  {/* Avatar + nom */}
                  <div className="flex flex-col items-center mb-3">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/70 text-primary-content flex items-center justify-center text-2xl font-bold shadow-md mb-3">
                      {initials}
                    </div>
                    <p className="font-bold text-sm text-center truncate w-full">
                      {formData.first_name || formData.last_name
                        ? `${formData.first_name} ${formData.last_name}`.trim()
                        : 'Nouveau utilisateur'}
                    </p>
                    <p className="text-xs text-base-content/60 text-center truncate w-full mt-0.5">
                      {formData.email || 'Aucun email'}
                    </p>
                    <span className={`badge ${formData.is_active ? 'badge-success' : 'badge-ghost'} badge-sm mt-2`}>
                      {formData.is_active ? 'Actif' : 'Inactif'}
                    </span>
                  </div>

                  <div className="divider my-3"></div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-base-content/60">Rôle :</span>
                      <span className="font-medium flex items-center gap-1">
                        <RoleIcon className={`w-3 h-3 ${roleInfo.color}`} />
                        {roleInfo.label}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-base-content/60">Username :</span>
                      <span className="font-mono truncate ml-2 max-w-[120px]">
                        {formData.username || '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-base-content/60">Téléphone :</span>
                      <span className="font-mono truncate ml-2 max-w-[120px]">
                        {formData.phone_number || '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Info box */}
            <div className="card bg-info/5 border border-info/20">
              <div className="card-body p-4">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-info flex-shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-medium text-info mb-1">À savoir</p>
                    <p className="text-base-content/70">
                      L'<strong>email</strong> est l'identifiant unique de connexion.
                      Le <strong>rôle</strong> détermine les permissions d'accès.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ BARRE FIXE EN BAS (bouton Enregistrer) ═══════════ */}
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-base-100 border-t border-base-300 shadow-lg lg:pl-72">
          <div className="flex items-center justify-end gap-3 px-6 py-3">
            <button
              type="button"
              onClick={() => navigate('/utilisateurs')}
              className="btn btn-ghost"
              disabled={chargement}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary gap-2 min-w-[160px]"
              disabled={chargement}
            >
              {chargement ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Enregistrement...</>
              ) : (
                <><Save className="w-4 h-4" /> {estEdition ? 'Enregistrer' : "Créer l'utilisateur"}</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default UtilisateurForm;