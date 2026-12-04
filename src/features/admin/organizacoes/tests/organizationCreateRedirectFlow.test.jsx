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
      const showDialog = await screen.findByRole('dialog', { name: orgName });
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

  it('Opção 2 (Show + Ponto aberto): ao cadastrar organização, abre a Show já com o modal de ponto de coleta aberto', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/organizacoes']}>
        <Routes>
          <Route path="/admin/organizacoes" element={<OrganizacoesPage />} />
          <Route path="/admin/organizacoes/:id" element={<OrganizacoesPage />} />
        </Routes>
      </MemoryRouter>
    );

    const flowBtn = await screen.findByRole('radio', { name: /2\. Show \+ Ponto aberto/i });
    fireEvent.click(flowBtn);

    fireEvent.click(screen.getByRole('button', { name: /Adicionar organização/i }));

    fireEvent.change(screen.getByLabelText(/Nome da Organização/i), {
      target: { value: 'Empresa Fluxo 2' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Cadastrar organização/i }));

    // Deve abrir tanto a Show quanto o modal de Novo Ponto de Coleta vinculado
    expect(await screen.findByText('Novo Ponto de Coleta')).toBeInTheDocument();
    expect(screen.getByText('Vinculado a Empresa Fluxo 2')).toBeInTheDocument();
  });

  it('Opção 3 (Wizard 2 etapas): cadastra organização no step 1 e ponto de coleta no step 2, exibindo ambos na Show', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/organizacoes']}>
        <Routes>
          <Route path="/admin/organizacoes" element={<OrganizacoesPage />} />
          <Route path="/admin/organizacoes/:id" element={<OrganizacoesPage />} />
        </Routes>
      </MemoryRouter>
    );

    const flowBtn = await screen.findByRole('radio', { name: /3\. Wizard \(2 etapas\)/i });
    fireEvent.click(flowBtn);

    fireEvent.click(screen.getByRole('button', { name: /Adicionar organização/i }));

    // Etapa 1
    fireEvent.change(screen.getByLabelText(/Nome da Organização/i), {
      target: { value: 'Empresa Wizard' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Próximo: Ponto de Coleta/i }));

    // Etapa 2
    fireEvent.change(screen.getByLabelText(/Apelido do Ponto/i), {
      target: { value: 'Matriz Wizard' },
    });
    fireEvent.change(screen.getByLabelText(/CEP/i), {
      target: { value: '60160-100' },
    });
    fireEvent.change(screen.getByLabelText(/Endereço \/ Rua/i), {
      target: { value: 'Av. Santos Dumont' },
    });
    fireEvent.change(screen.getByLabelText(/Número/i), {
      target: { value: '500' },
    });
    fireEvent.change(screen.getByLabelText(/Bairro/i), {
      target: { value: 'Aldeota' },
    });
    fireEvent.change(screen.getByLabelText(/Cidade/i), {
      target: { value: 'Fortaleza' },
    });
    fireEvent.change(screen.getByLabelText(/Estado \(UF\)/i), {
      target: { value: 'CE' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Concluir cadastro/i }));

    const showDialog = await screen.findByRole('dialog', { name: 'Empresa Wizard' });
    expect(showDialog).toHaveTextContent('Empresa Wizard');
    expect(showDialog).toHaveTextContent('Matriz Wizard');
  });

  it('Opção 4 (Formulário único): cadastra organização e ponto de coleta juntos em um único formulário e abre a Show', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/organizacoes']}>
        <Routes>
          <Route path="/admin/organizacoes" element={<OrganizacoesPage />} />
          <Route path="/admin/organizacoes/:id" element={<OrganizacoesPage />} />
        </Routes>
      </MemoryRouter>
    );

    const flowBtn = await screen.findByRole('radio', { name: /4\. Formulário único/i });
    fireEvent.click(flowBtn);

    fireEvent.click(screen.getByRole('button', { name: /Adicionar organização/i }));

    fireEvent.change(screen.getByLabelText(/Nome da Organização/i), {
      target: { value: 'Empresa Form Único' },
    });
    fireEvent.change(screen.getByLabelText(/Apelido do Ponto/i), {
      target: { value: 'Sede Única' },
    });
    fireEvent.change(screen.getByLabelText(/CEP/i), {
      target: { value: '60170-220' },
    });
    fireEvent.change(screen.getByLabelText(/Endereço \/ Rua/i), {
      target: { value: 'Rua Júlio Ibiapina' },
    });
    fireEvent.change(screen.getByLabelText(/Número/i), {
      target: { value: '120' },
    });
    fireEvent.change(screen.getByLabelText(/Bairro/i), {
      target: { value: 'Meireles' },
    });
    fireEvent.change(screen.getByLabelText(/Cidade/i), {
      target: { value: 'Fortaleza' },
    });
    fireEvent.change(screen.getByLabelText(/Estado \(UF\)/i), {
      target: { value: 'CE' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Cadastrar organização e ponto/i }));

    const showDialog = await screen.findByRole('dialog', { name: 'Empresa Form Único' });
    expect(showDialog).toHaveTextContent('Empresa Form Único');
    expect(showDialog).toHaveTextContent('Sede Única');
  });
});
