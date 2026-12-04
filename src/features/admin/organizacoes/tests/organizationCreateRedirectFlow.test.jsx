import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OrganizacoesPage } from '../OrganizacoesPage.jsx';
import { CadastroPage } from '@/features/cadastro/CadastroPage.jsx';
import { ORGANIZATION_TYPES } from '@/domain/constants/organizationTypes.js';

describe('Fluxo de Cadastro de Organização -> Redirecionamento para Show', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    [ORGANIZATION_TYPES.CLIENTE, 'Condomínio Verde Mar', '11.222.333/0001-44'],
    [ORGANIZATION_TYPES.COOPERATIVA, 'Coop Recicla Ceará', '22.333.444/0001-55'],
    [ORGANIZATION_TYPES.YBY, 'YBY Unidade Sul', '33.444.555/0001-66'],
  ])(
    'ao cadastrar organização do tipo %s em Organizações, deve abrir automaticamente a Show com botão de adicionar ponto de coleta',
    async (orgType, orgName, orgCnpj) => {
      render(
        <MemoryRouter initialEntries={['/admin/organizacoes']}>
          <Routes>
            <Route path="/admin/organizacoes" element={<OrganizacoesPage />} />
            <Route path="/admin/organizacoes/:id" element={<OrganizacoesPage />} />
          </Routes>
        </MemoryRouter>
      );

      // Aguarda carregamento inicial da tabela
      const addOrgBtn = await screen.findByRole('button', { name: /Adicionar organização/i });
      fireEvent.click(addOrgBtn);

      // Preenche o modal de nova organização
      fireEvent.change(screen.getByLabelText(/Nome da Organização/i), {
        target: { value: orgName },
      });
      fireEvent.change(screen.getByLabelText(/CNPJ/i), {
        target: { value: orgCnpj },
      });
      fireEvent.change(screen.getByLabelText(/Tipo de Organização/i), {
        target: { value: orgType },
      });

      fireEvent.click(screen.getByRole('button', { name: /Cadastrar organização/i }));

      // Deve exibir o Modal Show da organização recém-criada
      const showDialog = await screen.findByRole('dialog');
      expect(showDialog).toHaveTextContent(orgName);
      expect(showDialog).toHaveTextContent(orgCnpj);
      expect(showDialog).toHaveTextContent('Nenhum ponto de coleta cadastrado');

      // Botão para adicionar ponto de coleta disponível na Show
      const addPointBtn = within(showDialog).getByRole('button', {
        name: /Adicionar ponto de coleta/i,
      });
      expect(addPointBtn).toBeInTheDocument();

      // Clicar para adicionar ponto de coleta abre o CollectionPointModal já vinculado à organização
      fireEvent.click(addPointBtn);
      expect(await screen.findByText('Novo Ponto de Coleta')).toBeInTheDocument();
      expect(screen.getByText(`Vinculado a ${orgName}`)).toBeInTheDocument();
    }
  );

  it('ao cadastrar Cooperativa em /cadastro, deve redirecionar para a Show dessa organização', async () => {
    render(
      <MemoryRouter initialEntries={['/cadastro?tab=cooperativa']}>
        <Routes>
          <Route path="/cadastro" element={<CadastroPage />} />
          <Route path="/admin/organizacoes" element={<OrganizacoesPage />} />
          <Route path="/admin/organizacoes/:id" element={<OrganizacoesPage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Nome da Cooperativa/i), {
      target: { value: 'Cooperativa Nova Esperança' },
    });
    fireEvent.change(screen.getByLabelText(/Código de Acesso/i), {
      target: { value: 'coop2026' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Cadastrar Cooperativa/i }));

    const showDialog = await screen.findByRole('dialog', {}, { timeout: 3000 });
    expect(showDialog).toHaveTextContent('Cooperativa Nova Esperança');

    expect(
      within(showDialog).getByRole('button', { name: /Adicionar ponto de coleta/i })
    ).toBeInTheDocument();
  });
});
