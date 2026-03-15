document.addEventListener('DOMContentLoaded', () => {
    
    // --- Menu Mobile ---
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-list a');

    mobileBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        const icon = mobileBtn.querySelector('i');
        if (navMenu.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Fechar menu ao clicar em um link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            mobileBtn.querySelector('i').classList.remove('fa-times');
            mobileBtn.querySelector('i').classList.add('fa-bars');
        });
    });

    // --- Scroll Suave (para navegadores antigos) ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 100;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });

    // --- Animação ao Rolar (Scroll Animation) ---
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.scroll-animate').forEach(el => {
        observer.observe(el);
    });

    // --- Validação Simples do Formulário ---
    const form = document.getElementById('contactForm');
    
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if (name === '' || email === '' || message === '') {
                alert('Por favor, preencha todos os campos.');
                return;
            }

            if (!email.includes('@') || !email.includes('.')) {
                alert('Por favor, insira um e-mail válido.');
                return;
            }

            // Configuração do Supabase
            const supabaseUrl = 'https://tfwacreepivlpwqjntum.supabase.co'; 
            
            // 🔴 PASSO FINAL: Cole sua chave 'anon public' abaixo (ela começa com eyJ...)
            const supabaseKey = 'sb_publishable_Gf1K1uqo1zAi9y_gqZVGyg_rujLRjwP';

            // Verificação para te avisar se esqueceu de trocar a chave
            if (supabaseKey.includes('INSIRA_AQUI')) {
                alert('CONFIGURAÇÃO PENDENTE:\n\nVocê precisa abrir o arquivo script.js e colar sua chave API na linha 90.\n\nPegue a chave "anon" "public" no painel do Supabase (começa com "eyJ").');
                return;
            }

            if (typeof supabase === 'undefined') {
                alert('Erro: A biblioteca do Supabase não carregou. Verifique sua conexão com a internet.');
                return;
            }

            const client = supabase.createClient(supabaseUrl, supabaseKey);

            const btn = form.querySelector('button');
            const originalText = btn.innerText;
            
            btn.innerText = 'Enviando...';
            btn.disabled = true;

            try {
                const { error } = await client
                    .from('fale_conosco')
                    .insert([{ name: name, email: email, message: message }]);

                if (error) throw error;

                // --- ENVIO DE EMAIL (FormSubmit) ---
                // Envia uma cópia dos dados para o seu Gmail
                await fetch("https://formsubmit.co/ajax/reiswenderson135@gmail.com", {
                    method: "POST",
                    headers: { 
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        message: message,
                        _subject: "Novo Lead - HubFlow CRM" // Assunto do email
                    })
                });

                alert(`Obrigado, ${name}! Sua mensagem foi enviada e salva com sucesso.`);
                form.reset();
            } catch (error) {
                console.error('Erro ao salvar no Supabase:', error);
                alert('Erro detalhado: ' + (error.message || JSON.stringify(error)));
            } finally {
                btn.innerText = originalText;
                btn.disabled = false;
            }
        });
    }

    // --- Lógica do Modal de Planos ---
    const modal = document.getElementById('planModal');
    const closeBtn = document.querySelector('.close-modal');
    const planNameSpan = document.getElementById('selectedPlanName');
    const planInput = document.getElementById('planInput');
    const planForm = document.getElementById('planForm');
    const paymentResult = document.getElementById('paymentResult');
    const paymentSuccess = document.getElementById('paymentSuccess');
    let pollingInterval = null;
    
    // Preços dos planos
    const planPrices = {
        'Básico': 549.00,
        'Profissional': 910.00
    };
    
    // Abrir Modal ao clicar nos botões de plano
    document.querySelectorAll('.open-plan-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const plan = btn.getAttribute('data-plan');
            planNameSpan.textContent = plan;
            planInput.value = plan;
            
            // Reseta estado do modal
            planForm.style.display = 'block';
            paymentResult.style.display = 'none';
            paymentSuccess.style.display = 'none';
            modal.classList.add('active');
        });
    });

    // Fechar Modal
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            if (pollingInterval) clearInterval(pollingInterval); // Para a verificação se fechar
            modal.classList.remove('active');
        });
    }

    // Fechar ao clicar fora do modal
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            if (pollingInterval) clearInterval(pollingInterval); // Para a verificação se fechar
            modal.classList.remove('active');
        }
    });

    // Função auxiliar para validar CPF
    function validateCPF(cpf) {
        cpf = String(cpf).replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
        let sum = 0;
        let rest;
        for (let i = 1; i <= 9; i++) sum = sum + parseInt(cpf.substring(i - 1, i)) * (11 - i);
        rest = (sum * 10) % 11;
        if ((rest === 10) || (rest === 11)) rest = 0;
        if (rest !== parseInt(cpf.substring(9, 10))) return false;
        sum = 0;
        for (let i = 1; i <= 10; i++) sum = sum + parseInt(cpf.substring(i - 1, i)) * (12 - i);
        rest = (sum * 10) % 11;
        if ((rest === 10) || (rest === 11)) rest = 0;
        if (rest !== parseInt(cpf.substring(10, 11))) return false;
        return true;
    }

    // Enviar Formulário do Plano
    if (planForm) {
        const cpfInput = document.getElementById('planUserCPF');
        if (cpfInput) {
            cpfInput.addEventListener('input', (e) => {
                let value = e.target.value;
                // Remove tudo que não for dígito
                value = value.replace(/\D/g, "");
                // Aplica a máscara de CPF
                value = value.replace(/(\d{3})(\d)/, "$1.$2"); // Coloca ponto após o terceiro dígito
                value = value.replace(/(\d{3})(\d)/, "$1.$2"); // Coloca ponto após o sexto dígito
                value = value.replace(/(\d{3})(\d{2})$/, "$1-$2"); // Coloca hífen antes dos dois últimos dígitos
                // Atualiza o valor do campo
                e.target.value = value;
            });
        }

        planForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('planUserName').value;
            const phone = document.getElementById('planUserPhone').value;
            const email = document.getElementById('planUserEmail').value;
            const cpf = document.getElementById('planUserCPF').value;
            const plan = document.getElementById('planInput').value;
            const btn = planForm.querySelector('button');

            // Valida o CPF antes de continuar
            if (!validateCPF(cpf)) {
                alert('CPF inválido. Por favor, verifique os dados e tente novamente.');
                btn.innerText = 'Continuar para Pagamento';
                btn.disabled = false;
                return;
            }
            const cleanedCPF = String(cpf).replace(/[^\d]+/g, '');

            // Prepara msg combinada para usar a tabela existente
            const messageCombined = `Interesse no Plano: ${plan} | WhatsApp: ${phone} | CPF: ${cleanedCPF}`;
            const amount = planPrices[plan];

            btn.innerText = 'Gerando Pix...';
            btn.disabled = true;

            // Reutiliza a config do Supabase definida anteriormente no script
            // (Garante que supabase client existe antes de chamar)
            if (typeof supabase !== 'undefined') {
                const supabaseUrl = 'https://tfwacreepivlpwqjntum.supabase.co'; 
                const supabaseKey = 'sb_publishable_Gf1K1uqo1zAi9y_gqZVGyg_rujLRjwP';
                const client = supabase.createClient(supabaseUrl, supabaseKey);

                try {
                    // Salva no Supabase
                    const { error } = await client
                        .from('fale_conosco')
                        .insert([{ name: name, email: email, message: messageCombined }]);

                    if (error) throw error;

                    // --- GERAÇÃO DO PIX (MERCADO PAGO) ---
                    if (amount) {
                        // Divide o nome para pegar Primeiro e Último (Requisito da API)
                        const nameParts = name.trim().split(' ');
                        const firstName = nameParts[0] || 'Cliente';
                        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : 'Novo';

                        // Gera chave única compatível com todos os navegadores
                        const idempotencyKey = (typeof crypto !== 'undefined' && crypto.randomUUID) 
                            ? crypto.randomUUID() 
                            : Date.now().toString() + Math.random().toString();

                        // CHAMA O MERCADO PAGO DIRETAMENTE (Funciona sem Backend configurado)
                        const mpResponse = await fetch("https://api.mercadopago.com/v1/payments", {
                            method: "POST",
                            headers: {
                                "Authorization": "Bearer APP_USR-7975008797991865-030809-db014e5e70abbdb4176e5cd026f2996a-1297096869",
                                "Content-Type": "application/json",
                                "X-Idempotency-Key": idempotencyKey
                            },
                            body: JSON.stringify({
                                transaction_amount: amount,
                                description: `Pagamento Plano ${plan} - HubFlow`,
                                payment_method_id: "pix",
                                payer: {
                                    email: email,
                                    first_name: firstName,
                                    last_name: lastName,
                                    identification: { type: "CPF", number: cleanedCPF }
                                }
                            })
                        });

                        const mpData = await mpResponse.json();

                        if (mpResponse.status !== 201 && mpResponse.status !== 200) {
                            throw new Error(mpData.message || "Erro ao gerar Pix no Mercado Pago");
                        }


                        if (mpData.id) {
                            // Exibir QR Code

                            // Envia notificação por email (Pix Gerado)
                            await fetch("https://formsubmit.co/ajax/reiswenderson135@gmail.com", {
                                method: "POST",
                                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                                body: JSON.stringify({
                                    name: name, email: email, whatsapp: phone, plan: plan,
                                    _subject: `PIX GERADO: ${plan} - Cliente ${name}`
                                })
                            });

                            const qrCodeBase64 = mpData.point_of_interaction.transaction_data.qr_code_base64;
                            const qrCodeCopyPaste = mpData.point_of_interaction.transaction_data.qr_code;

                            document.getElementById('qrCodeImage').src = `data:image/png;base64,${qrCodeBase64}`;
                            document.getElementById('pixCopyPaste').value = qrCodeCopyPaste;

                            // Esconde formulário e mostra Pix
                            planForm.style.display = 'none';
                            paymentResult.style.display = 'block';
                            
                            // --- INICIA VERIFICAÇÃO AUTOMÁTICA DO PAGAMENTO ---
                            const paymentId = mpData.id;
                            
                            if (pollingInterval) clearInterval(pollingInterval);
                            
                            pollingInterval = setInterval(async () => {
                                try {
                                    // VERIFICA STATUS DIRETAMENTE
                                    const statusRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
                                        headers: {
                                            "Authorization": "Bearer APP_USR-7975008797991865-030809-db014e5e70abbdb4176e5cd026f2996a-1297096869"
                                        }
                                    });
                                    const statusData = await statusRes.json();
                                    
                                    if (statusData.status === 'approved') {
                                        clearInterval(pollingInterval);
                                        
                                        // Atualiza a tela para Sucesso
                                        paymentResult.style.display = 'none';
                                        paymentSuccess.style.display = 'block';
                                        
                                        // Envia email de confirmação com os dados do cliente
                                        await fetch("https://formsubmit.co/ajax/reiswenderson135@gmail.com", {
                                            method: "POST",
                                            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                                            body: JSON.stringify({
                                                name: name, email: email, whatsapp: phone, plan: plan,
                                                status: "PAGAMENTO APROVADO",
                                                _subject: `PAGAMENTO CONFIRMADO: ${plan} - ${name}`
                                            })
                                        });
                                    }
                                } catch (err) {
                                    console.error("Erro ao verificar status:", err);
                                }
                            }, 5000); // Verifica a cada 5 segundos
                            
                            alert('Pix gerado com sucesso! Realize o pagamento para ativar.');
                        } else {
                            console.error('Erro MP:', mpData);
                            // Envia notificação por email (Erro Pix - Lead salvo)
                            await fetch("https://formsubmit.co/ajax/reiswenderson135@gmail.com", {
                                method: "POST",
                                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                                body: JSON.stringify({
                                    name: name, email: email, whatsapp: phone, plan: plan,
                                    status: "Erro ao gerar Pix no Mercado Pago",
                                    _subject: `ERRO PIX: ${plan} - Cliente ${name}`
                                })
                            });
                            alert('Lead salvo, mas houve um erro ao gerar o Pix. Entraremos em contato.');
                        }
                    } else {
                        // Caso seja plano Empresa (sem preço definido)
                        await fetch("https://formsubmit.co/ajax/reiswenderson135@gmail.com", {
                            method: "POST",
                            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                            body: JSON.stringify({
                                name: name, email: email, whatsapp: phone, plan: plan,
                                _subject: `Interesse Empresa: ${plan} - Cliente ${name}`
                            })
                        });
                        alert('Solicitação recebida! Entraremos em contato para o plano Empresa.');
                        modal.classList.remove('active');
                    }
                    
                    planForm.reset(); 
                } catch (err) {
                    alert('Erro ao enviar: ' + err.message);
                }
                btn.innerText = 'Continuar para Pagamento'; 
                btn.disabled = false;
            }
        });

        // Botão de Copiar Código Pix
        const copyPixBtn = document.getElementById('copyPixBtn');
        if (copyPixBtn) {
            copyPixBtn.addEventListener('click', () => {
                const copyText = document.getElementById("pixCopyPaste");
                copyText.select();
                copyText.setSelectionRange(0, 99999); /* Para mobile */
                navigator.clipboard.writeText(copyText.value);
                
                const originalText = copyPixBtn.innerHTML;
                copyPixBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copiado!';
                setTimeout(() => {
                    copyPixBtn.innerHTML = originalText;
                }, 2000);
            });
        }
    }
});