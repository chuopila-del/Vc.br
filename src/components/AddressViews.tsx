import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronRight, ChevronUp, MapPin, Plus } from 'lucide-react';
import { Address } from '../types';

interface AddressListViewProps {
  addresses: Address[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddNew: () => void;
  onBack: () => void;
}

export const AddressListView: React.FC<AddressListViewProps> = ({
  addresses,
  selectedId,
  onSelect,
  onAddNew,
  onBack,
}) => {
  return (
    <div className="min-h-screen bg-[#F5F5F5] pb-20">
      <header className="sticky top-0 z-30 bg-white border-b border-[#EAEAEA] h-[50px] px-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center text-[#EE4D2D] cursor-pointer"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[18px] font-normal text-[#222222]">Selecionar Endereço</h1>
      </header>

      <div className="mt-2 bg-white divide-y divide-[#F0F0F0]">
        {addresses.map((addr) => {
          const active = addr.id === selectedId;
          return (
            <button
              key={addr.id}
              type="button"
              onClick={() => onSelect(addr.id)}
              className="w-full px-4 py-3.5 flex items-start gap-3 text-left hover:bg-[#FAFAFA] cursor-pointer"
            >
              <div className="pt-0.5">
                {active ? (
                  <div className="w-5 h-5 rounded-full bg-[#EE4D2D] flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </div>
                ) : (
                  <MapPin className="w-5 h-5 text-[#999999]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[14px] font-medium text-[#222222]">{addr.fullName}</span>
                  <span className="text-[12.5px] text-[#757575]">| {addr.phone}</span>
                </div>
                <div className="text-[13px] text-[#555555] mt-1">
                  {addr.street}, {addr.noNumber ? 'S/N' : addr.number}
                  {addr.complement ? `, ${addr.complement}` : ''}
                </div>
                <div className="text-[13px] text-[#555555]">
                  {addr.neighborhood}, {addr.stateCity}, CEP {addr.cep}
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  {addr.isDefault && (
                    <span className="px-1.5 py-0.5 border border-[#EE4D2D] text-[#EE4D2D] text-[10.5px] rounded-[2px]">
                      Padrão
                    </span>
                  )}
                  <span className="px-1.5 py-0.5 border border-[#DCDCDC] text-[#666666] text-[10.5px] rounded-[2px]">
                    {addr.saveAs}
                  </span>
                </div>
              </div>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onAddNew}
          className="w-full py-4 flex items-center justify-center gap-2 text-[#EE4D2D] text-[14px] font-medium hover:bg-[#FAFAFA] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Adicionar Novo Endereço</span>
        </button>
      </div>
    </div>
  );
};

interface NewAddressViewProps {
  onSave: (address: Omit<Address, 'id'>) => void;
  onBack: () => void;
}

export const NewAddressView: React.FC<NewAddressViewProps> = ({ onSave, onBack }) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [cep, setCep] = useState('');
  const [stateCity, setStateCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [noNumber, setNoNumber] = useState(false);
  const [complement, setComplement] = useState('');
  const [reference, setReference] = useState('');
  const [saveAs, setSaveAs] = useState<'Residencial' | 'Comercial'>('Residencial');
  const [isDefault, setIsDefault] = useState(true);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [deliveryHours, setDeliveryHours] = useState('Entregar em horário comercial');
  const [cepLookupMsg, setCepLookupMsg] = useState('');

  const formatPhone = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const handleCepChange = async (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 8);
    const formatted = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
    setCep(formatted);

    if (digits.length === 8) {
      setCepLookupMsg('Buscando CEP...');
      try {
        const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
        const data = await res.json();
        if (!data.erro) {
          setStateCity(`${data.uf} - ${data.localidade}`);
          if (data.bairro) setNeighborhood(data.bairro);
          if (data.logradouro) setStreet(data.logradouro);
          setCepLookupMsg('');
        } else {
          setCepLookupMsg('CEP não encontrado — preencha manualmente.');
        }
      } catch {
        setCepLookupMsg('');
      }
    } else {
      setCepLookupMsg('');
    }
  };

  const isValid =
    fullName.trim().length >= 2 &&
    phone.replace(/\D/g, '').length >= 10 &&
    cep.replace(/\D/g, '').length === 8 &&
    stateCity.trim().length >= 2 &&
    neighborhood.trim().length >= 2 &&
    street.trim().length >= 2 &&
    (noNumber || number.trim().length >= 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSave({
      fullName: fullName.trim(),
      phone: phone.trim(),
      cep: cep.trim(),
      stateCity: stateCity.trim(),
      neighborhood: neighborhood.trim(),
      street: street.trim(),
      number: noNumber ? 'S/N' : number.trim(),
      noNumber,
      complement: complement.trim(),
      reference: reference.trim(),
      saveAs,
      isDefault,
      deliveryHours: instructionsOpen ? deliveryHours : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="min-h-screen bg-[#F5F5F5] pb-6">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#EAEAEA] h-[50px] px-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center text-[#EE4D2D] cursor-pointer"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[18px] font-normal text-[#222222]">Novo Endereço</h1>
      </header>

      {/* Contato */}
      <div className="px-3.5 py-2 text-[13px] text-[#757575]">Contato</div>
      <div className="bg-white divide-y divide-[#F0F0F0]">
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Nome Completo"
          className="w-full px-3.5 py-3.5 text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none"
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(formatPhone(e.target.value))}
          placeholder="Número de Telefone"
          className="w-full px-3.5 py-3.5 text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none tabular-nums"
        />
      </div>

      {/* Endereço */}
      <div className="px-3.5 py-2 text-[13px] text-[#757575]">Endereço</div>
      <div className="bg-white divide-y divide-[#F0F0F0]">
        <div>
          <input
            type="text"
            inputMode="numeric"
            value={cep}
            onChange={(e) => handleCepChange(e.target.value)}
            placeholder="CEP"
            className="w-full px-3.5 py-3.5 text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none tabular-nums"
          />
          {cepLookupMsg && (
            <div className="px-3.5 pb-2 text-[11.5px] text-[#757575]">{cepLookupMsg}</div>
          )}
        </div>
        <input
          type="text"
          value={stateCity}
          onChange={(e) => setStateCity(e.target.value)}
          placeholder="Estado-Cidade"
          className="w-full px-3.5 py-3.5 text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none"
        />
        <input
          type="text"
          value={neighborhood}
          onChange={(e) => setNeighborhood(e.target.value)}
          placeholder="Bairro"
          className="w-full px-3.5 py-3.5 text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none"
        />
        <input
          type="text"
          value={street}
          onChange={(e) => setStreet(e.target.value)}
          placeholder="Rua / Avenida"
          className="w-full px-3.5 py-3.5 text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none"
        />

        {/* Número + Sem Número */}
        <div className="flex items-stretch">
          <input
            type="text"
            value={noNumber ? 'S/N' : number}
            disabled={noNumber}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="Número"
            className="flex-1 min-w-0 px-3.5 py-3.5 text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] disabled:bg-[#FAFAFA] disabled:text-[#999999] focus:outline-none"
          />
          <label className="border-l border-[#F0F0F0] px-3.5 flex items-center gap-2 text-[13.5px] text-[#757575] cursor-pointer shrink-0 select-none">
            <span>Sem Número</span>
            <input
              type="checkbox"
              checked={noNumber}
              onChange={(e) => setNoNumber(e.target.checked)}
              className="w-4 h-4 accent-[#EE4D2D] rounded cursor-pointer"
            />
          </label>
        </div>

        <input
          type="text"
          value={complement}
          onChange={(e) => setComplement(e.target.value)}
          placeholder="Complemento"
          className="w-full px-3.5 py-3.5 text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none"
        />
        <input
          type="text"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Referência / Bloco / Descrição"
          className="w-full px-3.5 py-3.5 text-[14.5px] text-[#222222] placeholder:text-[#9E9E9E] focus:outline-none"
        />
      </div>

      {/* Definições */}
      <div className="px-3.5 py-2 text-[13px] text-[#757575]">Definições</div>
      <div className="bg-white divide-y divide-[#F0F0F0]">
        <div className="px-3.5 py-3 flex items-center justify-between gap-2">
          <span className="text-[14.5px] text-[#222222]">Salvar Como</span>
          <div className="flex items-center gap-2">
            {(['Residencial', 'Comercial'] as const).map((type) => {
              const active = saveAs === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSaveAs(type)}
                  className={`px-3.5 py-1.5 rounded-[3px] text-[13.5px] transition-colors cursor-pointer ${
                    active
                      ? 'border border-[#EE4D2D] text-[#EE4D2D] bg-[#FFF5F2]'
                      : 'bg-[#F5F5F5] text-[#444444] border border-transparent'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-3.5 py-3.5 flex items-center justify-between gap-2">
          <span className="text-[14.5px] text-[#222222]">Definir como Endereço Padrão</span>
          <button
            type="button"
            role="switch"
            aria-checked={isDefault}
            onClick={() => setIsDefault((p) => !p)}
            className={`w-[50px] h-[28px] rounded-full p-0.5 transition-colors cursor-pointer ${
              isDefault ? 'bg-[#A5E8BD]' : 'bg-[#E0E0E0]'
            }`}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                isDefault ? 'translate-x-[22px]' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Instruções */}
      <div className="px-3.5 py-2 text-[13px] text-[#757575]">Instruções</div>
      <div className="bg-white px-3.5 py-3.5">
        <button
          type="button"
          onClick={() => setInstructionsOpen((p) => !p)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <span className="text-[14.5px] font-medium text-[#222222]">
            Instruções e Horário de Entrega (Opcional)
          </span>
          {instructionsOpen ? (
            <ChevronUp className="w-4 h-4 text-[#888888]" />
          ) : (
            <ChevronRight className="w-4 h-4 text-[#888888]" />
          )}
        </button>
        <p className="mt-1.5 text-[12.5px] text-[#888888] leading-snug">
          Mais informações sobre o seu endereço nos ajudarão a entregar o seu pacote e serão usadas
          sempre que possível
        </p>

        {instructionsOpen && (
          <div className="mt-3 pt-3 border-t border-[#F2F2F2] space-y-2">
            {[
              'Entregar em horário comercial',
              'Entregar também aos sábados',
              'Deixar na portaria / recepção',
            ].map((opt) => (
              <label key={opt} className="flex items-center gap-2 text-[13px] text-[#333333] cursor-pointer">
                <input
                  type="radio"
                  name="deliveryHours"
                  checked={deliveryHours === opt}
                  onChange={() => setDeliveryHours(opt)}
                  className="accent-[#EE4D2D]"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Submeter Button */}
      <div className="px-3.5 mt-4">
        <button
          type="submit"
          disabled={!isValid}
          className={`w-full h-[46px] rounded-[3px] text-[15px] font-medium uppercase tracking-wide transition-colors ${
            isValid
              ? 'bg-[#EE4D2D] hover:bg-[#E04324] text-white cursor-pointer'
              : 'bg-[#E0E0E0] text-[#9E9E9E] cursor-not-allowed'
          }`}
        >
          SUBMETER
        </button>
      </div>
    </form>
  );
};
