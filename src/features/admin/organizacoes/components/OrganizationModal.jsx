import React, { useState, useEffect } from 'react';
import { X, Building2, ArrowLeft, ArrowRight } from 'lucide-react';
import { InputField } from '@/shared/ui/InputField.jsx';
import { SelectField } from '@/shared/ui/SelectField.jsx';
import { Button } from '@/shared/ui/Button.jsx';
import {
  ORGANIZATION_TYPES,
  ORGANIZATION_TYPE_LIST,
  ORGANIZATION_STATUS,
} from '@/domain/constants/organizationTypes.js';
import { CollectionPointFields, EMPTY_INITIAL_POINT } from './CollectionPointFields.jsx';

export function OrganizationModal({
  organization,
  creationFlow = 'show',
  onClose,
  onSave,
  saving,
}) {
  const isEditing = Boolean(organization);
  const isWizard = !isEditing && creationFlow === 'wizard';
  const isSingleForm = !isEditing && creationFlow === 'single';

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [type, setType] = useState(ORGANIZATION_TYPES.CLIENTE);
  const [status, setStatus] = useState(ORGANIZATION_STATUS.ATIVA);
  const [pointData, setPointData] = useState(EMPTY_INITIAL_POINT);

  useEffect(() => {
    setStep(1);
    setPointData(EMPTY_INITIAL_POINT);
    if (organization) {
      setName(organization.name || '');
      setCnpj(organization.cnpj || '');
      setType(organization.type || ORGANIZATION_TYPES.CLIENTE);
      setStatus(organization.status || ORGANIZATION_STATUS.ATIVA);
    } else {
      setName('');
      setCnpj('');
      setType(ORGANIZATION_TYPES.CLIENTE);
      setStatus(ORGANIZATION_STATUS.ATIVA);
    }
  }, [organization, creationFlow]);

  const handleCnpjChange = (e) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 14);
    let formatted = raw;
    if (raw.length > 2) formatted = `${raw.slice(0, 2)}.${raw.slice(2)}`;
    if (raw.length > 5) formatted = `${formatted.slice(0, 6)}.${raw.slice(5)}`;
    if (raw.length > 8) formatted = `${formatted.slice(0, 10)}/${raw.slice(8)}`;
    if (raw.length > 12) formatted = `${formatted.slice(0, 15)}-${raw.slice(12)}`;
    setCnpj(formatted);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (isWizard && step === 1) {
      setStep(2);
      return;
    }

    const orgPayload = {
      name: name.trim(),
      cnpj: cnpj.trim(),
      type,
      status,
    };

    if (isWizard || isSingleForm) {
      onSave(orgPayload, {
        ...pointData,
        city: pointData.city || 'Fortaleza',
        state: pointData.state || 'CE',
      });
    } else {
      onSave(orgPayload);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className={`bg-white rounded-2xl w-full p-6 border border-yby-border shadow-popup relative max-h-[90vh] overflow-y-auto ${
          isSingleForm || (isWizard && step === 2) ? 'max-w-2xl' : 'max-w-lg'
        }`}
        role="dialog"
        aria-modal="true"
      >
        {/* Topo do Modal */}
        <div className="flex items-center justify-between border-b border-yby-border/60 pb-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-yby-tint text-yby-primary flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-yby-heading">
                {isEditing ? 'Editar Organização' : 'Nova Organização'}
              </h3>
              <p className="text-xs text-yby-muted">
                {isEditing
                  ? 'Atualize os dados e o status da entidade'
                  : isWizard
                  ? `Etapa ${step} de 2: ${step === 1 ? 'Dados da Organização' : 'Ponto de Coleta'}`
                  : isSingleForm
                  ? 'Cadastre a organização e o ponto de coleta inicial em um único formulário'
                  : 'Cadastre um novo cliente, cooperativa ou unidade YBY na plataforma'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-yby-muted hover:text-yby-heading hover:bg-yby-surface"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Indicador do Wizard (2 etapas) */}
        {isWizard && (
          <div className="grid grid-cols-2 gap-2 mb-5">
            <div
              className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                step === 1
                  ? 'bg-yby-tint text-yby-primary border-yby-primary/30'
                  : 'bg-yby-surface/60 text-yby-muted border-yby-border'
              }`}
            >
              1. Dados da Organização
            </div>
            <div
              className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                step === 2
                  ? 'bg-yby-tint text-yby-primary border-yby-primary/30'
                  : 'bg-yby-surface/60 text-yby-muted border-yby-border'
              }`}
            >
              2. Ponto de Coleta
            </div>
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {(!isWizard || step === 1) && (
            <>
              <InputField
                label="Nome da Organização / Razão Social"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Condomínio Solar das Flores"
              />

              <InputField
                label="CNPJ"
                placeholder="00.000.000/0001-00"
                value={cnpj}
                onChange={handleCnpjChange}
              />

              <SelectField
                label="Tipo de Organização"
                required
                options={ORGANIZATION_TYPE_LIST}
                value={type}
                onChange={(e) => setType(e.target.value)}
              />

              <div className="flex items-center justify-between p-3.5 bg-yby-surface/50 rounded-xl border border-yby-border/60">
                <div>
                  <span className="text-xs font-bold text-yby-heading block">Status da Organização</span>
                  <p className="text-[11px] text-yby-muted">
                    Organizações inativas não aparecem em novas rotas de coleta
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setStatus((prev) =>
                      prev === ORGANIZATION_STATUS.ATIVA
                        ? ORGANIZATION_STATUS.INATIVA
                        : ORGANIZATION_STATUS.ATIVA
                    )
                  }
                  className="inline-flex items-center gap-2 p-1 rounded-lg hover:bg-yby-surface transition-colors cursor-pointer"
                  aria-label={`Alternar status da organização (atualmente ${status})`}
                >
                  <div
                    className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                      status === ORGANIZATION_STATUS.ATIVA ? 'bg-yby-primary' : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform shadow-sm ${
                        status === ORGANIZATION_STATUS.ATIVA ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      status === ORGANIZATION_STATUS.ATIVA ? 'text-yby-primary' : 'text-yby-muted'
                    }`}
                  >
                    {status}
                  </span>
                </button>
              </div>
            </>
          )}

          {(isSingleForm || (isWizard && step === 2)) && (
            <div className={isSingleForm ? 'pt-2' : ''}>
              <CollectionPointFields
                value={pointData}
                onChange={setPointData}
                title={isSingleForm ? 'Ponto de Coleta' : 'Dados do Ponto de Coleta'}
              />
            </div>
          )}

          {/* Botões de Ação */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-yby-border/60">
            {isWizard && step === 2 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
                disabled={saving}
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Voltar
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
                Cancelar
              </Button>
            )}

            <Button type="submit" variant="primary" loading={saving}>
              {isEditing ? (
                'Salvar alterações'
              ) : isWizard && step === 1 ? (
                <>
                  Próximo: Ponto de Coleta
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </>
              ) : isWizard ? (
                'Concluir cadastro'
              ) : isSingleForm ? (
                'Cadastrar organização e ponto'
              ) : (
                'Cadastrar organização'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
