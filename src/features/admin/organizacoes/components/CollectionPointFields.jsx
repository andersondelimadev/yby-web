import React, { useCallback } from 'react';
import { MapPin } from 'lucide-react';
import { InputField } from '@/shared/ui/InputField.jsx';
import { useCepLookup } from '@/shared/hooks/useCepLookup.js';

export const EMPTY_INITIAL_POINT = {
  nickname: '',
  zip_code: '',
  address: '',
  number: '',
  neighborhood: '',
  city: '',
  state: '',
  active: true,
};

/**
 * Campos reutilizáveis de Ponto de Coleta para uso no Wizard (Etapa 2)
 * e no Formulário Único de criação de Organização.
 * Inclui máscara e consulta automática de CEP via ViaCEP.
 */
export function CollectionPointFields({ value, onChange, title = 'Ponto de Coleta Inicial' }) {
  const handleAddressFound = useCallback(
    (found) => {
      onChange((prev) => ({
        ...prev,
        address: found.street || prev.address,
        neighborhood: found.neighborhood || prev.neighborhood,
        city: found.city || prev.city,
        state: found.uf || found.state || prev.state,
      }));
    },
    [onChange]
  );

  const { loading: loadingCep, lookupCep, formatCep } = useCepLookup(handleAddressFound);

  const updateField = (field, fieldValue) => {
    onChange((prev) => ({ ...prev, [field]: fieldValue }));
  };

  const handleCepChange = (e) => {
    const formatted = formatCep(e.target.value);
    updateField('zip_code', formatted);

    const digits = formatted.replace(/\D/g, '');
    if (digits.length === 8) {
      lookupCep(digits);
    }
  };

  const handleCepBlur = () => {
    const digits = String(value.zip_code || '').replace(/\D/g, '');
    if (digits.length === 8) {
      lookupCep(digits);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-yby-border/60">
        <MapPin className="w-4 h-4 text-yby-primary shrink-0" />
        <h4 className="text-sm font-extrabold text-yby-heading">{title}</h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <InputField
          label="Apelido do Ponto"
          required
          placeholder="Ex.: Matriz, Portaria Norte"
          value={value.nickname}
          onChange={(e) => updateField('nickname', e.target.value)}
        />

        <InputField
          label="CEP"
          required
          placeholder="00000-000"
          maxLength={9}
          value={value.zip_code}
          onChange={handleCepChange}
          onBlur={handleCepBlur}
          helperText={loadingCep ? 'Buscando endereço pelo CEP...' : 'Preenchimento automático via CEP'}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="sm:col-span-2">
          <InputField
            label="Endereço / Rua"
            required
            placeholder="Ex.: Av. Santos Dumont"
            value={value.address}
            onChange={(e) => updateField('address', e.target.value)}
          />
        </div>

        <InputField
          label="Número"
          required
          placeholder="Ex.: 1200"
          value={value.number}
          onChange={(e) => updateField('number', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <InputField
          label="Bairro"
          required
          placeholder="Ex.: Aldeota"
          value={value.neighborhood}
          onChange={(e) => updateField('neighborhood', e.target.value)}
        />

        <InputField
          label="Cidade"
          required
          placeholder="Ex.: Fortaleza"
          value={value.city}
          onChange={(e) => updateField('city', e.target.value)}
        />

        <InputField
          label="Estado (UF)"
          required
          placeholder="Ex.: CE"
          maxLength={2}
          value={value.state}
          onChange={(e) => updateField('state', e.target.value.toUpperCase())}
        />
      </div>
    </div>
  );
}
