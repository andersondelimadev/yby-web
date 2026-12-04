import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/shared/layout/PageHeader.jsx';
import { PillTabs } from '@/shared/ui/PillTabs.jsx';
import { ClientForm } from './components/ClientForm.jsx';
import { CooperativeForm, ManagerForm } from './components/CooperativeForm.jsx';

export function CadastroPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') || 'cliente';
  const activeTab = rawTab === 'gestor' ? 'usuario' : rawTab;

  const tabs = [
    { id: 'cliente', label: 'Cliente' },
    { id: 'cooperativa', label: 'Cooperativa' },
    { id: 'usuario', label: 'Usuário' },
  ];

  const handleTabChange = (newTab) => {
    setSearchParams({ tab: newTab });
  };

  const handleOrganizationCreated = (createdOrg) => {
    if (createdOrg?.id) {
      navigate(`/admin/organizacoes/${createdOrg.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cadastro"
        subtitle="Cadastre clientes, cooperativas e usuários da plataforma"
      />

      {/* Abas em Pílula */}
      <PillTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={handleTabChange}
      />

      {/* Formulário da Aba Ativa */}
      {activeTab === 'cliente' && (
        <ClientForm onCancel={() => navigate('/admin/organizacoes')} onSuccess={handleOrganizationCreated} />
      )}
      {activeTab === 'cooperativa' && (
        <CooperativeForm onCancel={() => navigate('/admin/organizacoes')} onSuccess={handleOrganizationCreated} />
      )}
      {(activeTab === 'usuario' || activeTab === 'gestor') && <ManagerForm onCancel={() => {}} />}
    </div>
  );
}
