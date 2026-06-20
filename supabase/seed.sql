-- ============================================================
-- CrediAyudarte CRM — datos semilla ficticios
-- Ejecutar después de aplicar las migraciones (0001..0014).
-- Usuarios de prueba: contraseña Crediayudarte2026*
-- ============================================================

-- Usuarios de autenticación (uno por rol). El trigger handle_new_user crea su profile.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
values
  ('00000000-0000-0000-0000-000000000000','11111111-1111-1111-1111-111111111111','authenticated','authenticated','admin@crediayudarte.test',    crypt('Crediayudarte2026*', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Administrador General","role":"admin"}', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000','22222222-2222-2222-2222-222222222222','authenticated','authenticated','carla@crediayudarte.test',    crypt('Crediayudarte2026*', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Carla Rodríguez","role":"coordinator"}', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000','33333333-3333-3333-3333-333333333333','authenticated','authenticated','asesor@crediayudarte.test',   crypt('Crediayudarte2026*', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Andrés Mejía","role":"advisor"}', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000','44444444-4444-4444-4444-444444444444','authenticated','authenticated','analista@crediayudarte.test', crypt('Crediayudarte2026*', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Paola Suárez","role":"analyst"}', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000','55555555-5555-5555-5555-555555555555','authenticated','authenticated','consulta@crediayudarte.test', crypt('Crediayudarte2026*', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Usuario Consulta","role":"viewer"}', '', '', '', '')
on conflict (id) do nothing;

insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, jsonb_build_object('sub', u.id::text, 'email', u.email), 'email', u.email, now(), now(), now()
from auth.users u
where u.email like '%@crediayudarte.test'
  and not exists (select 1 from auth.identities i where i.user_id = u.id);

-- Entidades pagadoras
insert into public.employers (id,name,nit,type,contact_phone,payment_day) values
 ('e1111111-1111-1111-1111-111111111111','FOMAG - Fondo Prestacional del Magisterio','830053105','pagaduria','6017560000',30),
 ('e2222222-2222-2222-2222-222222222222','Colpensiones','900336004','fondo_pension','6014055000',30),
 ('e3333333-3333-3333-3333-333333333333','CASUR - Caja de Retiro Policía','800141397','fondo_pension','6015147000',30),
 ('e4444444-4444-4444-4444-444444444444','Gobernación Norte de Santander','800103923','entidad_publica','6075828888',25)
on conflict (id) do nothing;

-- Entidades financieras
insert into public.financial_entities (id,name,nit,platform_name,contact_phone) values
 ('f1111111-1111-1111-1111-111111111111','Banco Popular','860007738','Libranza Popular','6013390000'),
 ('f2222222-2222-2222-2222-222222222222','Bancolombia','890903938','Sucursal Virtual Empresas','6014045000'),
 ('f3333333-3333-3333-3333-333333333333','Bayport Colombia','900244268','Bayport Online','6017462000'),
 ('f4444444-4444-4444-4444-444444444444','Financiera Comultrasan','890205565','Portal Convenios','6076915000')
on conflict (id) do nothing;

-- Clientes
insert into public.clients (id,full_name,document_type,document_number,phone,email,employer_id,employment_type,income,current_deductions,arrival_channel,assigned_to,created_by,status) values
 ('a1111111-1111-1111-1111-111111111111','Martha Janeth Villamizar','CC','60345678','3151111111','martha.v@example.com','e1111111-1111-1111-1111-111111111111','docente',3800000,950000,'whatsapp','33333333-3333-3333-3333-333333333333','33333333-3333-3333-3333-333333333333','activo'),
 ('a2222222-2222-2222-2222-222222222222','José Jesús Morales Chacón','CC','13456789','3152222222','jose.m@example.com','e1111111-1111-1111-1111-111111111111','docente',4200000,1800000,'oficina','33333333-3333-3333-3333-333333333333','33333333-3333-3333-3333-333333333333','activo'),
 ('a3333333-3333-3333-3333-333333333333','Harold Wilson Serrano','CC','88112233','3153333333','harold.s@example.com','e3333333-3333-3333-3333-333333333333','pensionado',5200000,1200000,'referido','22222222-2222-2222-2222-222222222222','22222222-2222-2222-2222-222222222222','activo'),
 ('a4444444-4444-4444-4444-444444444444','Rolando Rincón Jiménez','CC','13988776','3154444444','rolando.r@example.com','e1111111-1111-1111-1111-111111111111','docente',3600000,2100000,'whatsapp','33333333-3333-3333-3333-333333333333','33333333-3333-3333-3333-333333333333','activo'),
 ('a5555555-5555-5555-5555-555555555555','Gloria Esperanza Pérez','CC','60998877','3155555555','gloria.p@example.com','e4444444-4444-4444-4444-444444444444','empleado_publico',2800000,2400000,'oficina','22222222-2222-2222-2222-222222222222','22222222-2222-2222-2222-222222222222','activo'),
 ('a6666666-6666-6666-6666-666666666666','Luis Alberto Carrillo','CC','5443322','3156666666','luis.c@example.com','e2222222-2222-2222-2222-222222222222','pensionado',2300000,300000,'whatsapp','33333333-3333-3333-3333-333333333333','33333333-3333-3333-3333-333333333333','activo')
on conflict (id) do nothing;

-- Casos (varios estados)
insert into public.credit_cases (id,client_id,status,assigned_advisor,assigned_analyst,recommended_entity_id,requested_amount,purpose,rejection_reason,created_by) values
 ('b1111111-1111-1111-1111-111111111111','a1111111-1111-1111-1111-111111111111','oferta_enviada','33333333-3333-3333-3333-333333333333','44444444-4444-4444-4444-444444444444','f1111111-1111-1111-1111-111111111111',20000000,'Libre inversión',null,'33333333-3333-3333-3333-333333333333'),
 ('b2222222-2222-2222-2222-222222222222','a2222222-2222-2222-2222-222222222222','documentos_pendientes','33333333-3333-3333-3333-333333333333',null,null,15000000,'Libre inversión',null,'33333333-3333-3333-3333-333333333333'),
 ('b3333333-3333-3333-3333-333333333333','a3333333-3333-3333-3333-333333333333','desembolso_realizado','22222222-2222-2222-2222-222222222222','44444444-4444-4444-4444-444444444444','f2222222-2222-2222-2222-222222222222',30000000,'Compra de cartera',null,'22222222-2222-2222-2222-222222222222'),
 ('b4444444-4444-4444-4444-444444444444','a4444444-4444-4444-4444-444444444444','certificados_pendientes','33333333-3333-3333-3333-333333333333','44444444-4444-4444-4444-444444444444','f3333333-3333-3333-3333-333333333333',25000000,'Compra de cartera',null,'33333333-3333-3333-3333-333333333333'),
 ('b5555555-5555-5555-5555-555555555555','a5555555-5555-5555-5555-555555555555','no_viable','22222222-2222-2222-2222-222222222222','44444444-4444-4444-4444-444444444444',null,10000000,'Libre inversión','Capacidad de endeudamiento insuficiente; descuentos superan el 50% de la nómina.','22222222-2222-2222-2222-222222222222'),
 ('b6666666-6666-6666-6666-666666666666','a6666666-6666-6666-6666-666666666666','nuevo_contacto','33333333-3333-3333-3333-333333333333',null,null,8000000,'Libre inversión',null,'33333333-3333-3333-3333-333333333333'),
 ('b7777777-7777-7777-7777-777777777777','a1111111-1111-1111-1111-111111111111','preanalisis_en_curso','33333333-3333-3333-3333-333333333333','44444444-4444-4444-4444-444444444444',null,12000000,'Compra de cartera',null,'33333333-3333-3333-3333-333333333333')
on conflict (id) do nothing;

-- Preanálisis
insert into public.pre_analyses (case_id,income,payroll_deductions,capacity_pct,debt_capacity,mora_type,has_embargo,preliminary_risk,possibility,recommendation,analyst_id) values
 ('b1111111-1111-1111-1111-111111111111',3800000,950000,50,950000,'sin_mora',false,'bajo','viable','Cliente con buena capacidad; recomendar Banco Popular.','44444444-4444-4444-4444-444444444444'),
 ('b7777777-7777-7777-7777-777777777777',3800000,950000,50,950000,'sin_mora',false,'bajo','viable','Evaluar compra de cartera para liberar cuota.','44444444-4444-4444-4444-444444444444'),
 ('b5555555-5555-5555-5555-555555555555',2800000,2400000,50,-1000000,'mora_leve',false,'alto','no_viable','Descuentos superan el 50% de la nómina; no viable por ahora.','44444444-4444-4444-4444-444444444444');

-- Perfilamiento
insert into public.risk_profiles (case_id,financial_entity_id,consulted_at,result,score,risk_category,responsible_id,source) values
 ('b1111111-1111-1111-1111-111111111111','f1111111-1111-1111-1111-111111111111',current_date-2,'aprobado','720','A','44444444-4444-4444-4444-444444444444','manual');

-- Ofertas
insert into public.offers (case_id,financial_entity_id,requested_amount,approved_amount,monthly_rate,term_months,monthly_payment,cartera_purchase_value,estimated_remnant,status,created_by) values
 ('b1111111-1111-1111-1111-111111111111','f1111111-1111-1111-1111-111111111111',20000000,20000000,0.0135,12,1816538,0,18183462,'enviada','44444444-4444-4444-4444-444444444444'),
 ('b1111111-1111-1111-1111-111111111111','f3333333-3333-3333-3333-333333333333',20000000,18000000,0.0145,24,895000,0,18000000,'borrador','44444444-4444-4444-4444-444444444444');

-- Compra de cartera (caso b4) + certificado vencido para demostrar el bloqueo
insert into public.debts_to_purchase (id,case_id,current_entity_id,current_entity_name,obligation_number,certified_balance,payment_status,responsible_id) values
 ('d4444441-0000-0000-0000-000000000001','b4444444-4444-4444-4444-444444444444','f2222222-2222-2222-2222-222222222222','Bancolombia','OBL-99812',8500000,'pendiente','33333333-3333-3333-3333-333333333333'),
 ('d4444442-0000-0000-0000-000000000002','b4444444-4444-4444-4444-444444444444','f4444444-4444-4444-4444-444444444444','Comultrasan','OBL-44120',6200000,'pendiente','33333333-3333-3333-3333-333333333333')
on conflict (id) do nothing;

insert into public.balance_certificates (debt_id,case_id,financial_entity_id,certified_amount,issue_date,expiry_date,status,responsible_id) values
 ('d4444441-0000-0000-0000-000000000001','b4444444-4444-4444-4444-444444444444','f2222222-2222-2222-2222-222222222222',8500000,current_date-5,current_date+25,'vigente','33333333-3333-3333-3333-333333333333'),
 ('d4444442-0000-0000-0000-000000000002','b4444444-4444-4444-4444-444444444444','f4444444-4444-4444-4444-444444444444',6200000,current_date-40,current_date-5,'vencido','33333333-3333-3333-3333-333333333333');

-- Documentos (metadatos; los archivos se cargan desde la app)
insert into public.documents (client_id,case_id,category,status,title,uploaded_by) values
 ('a1111111-1111-1111-1111-111111111111','b1111111-1111-1111-1111-111111111111','identidad','recibido','Cédula de ciudadanía','33333333-3333-3333-3333-333333333333'),
 ('a1111111-1111-1111-1111-111111111111','b1111111-1111-1111-1111-111111111111','desprendibles_nomina','recibido','Desprendible de nómina (mes 1)','33333333-3333-3333-3333-333333333333'),
 ('a2222222-2222-2222-2222-222222222222','b2222222-2222-2222-2222-222222222222','identidad','pendiente','Cédula de ciudadanía',null),
 ('a2222222-2222-2222-2222-222222222222','b2222222-2222-2222-2222-222222222222','desprendibles_nomina','pendiente','Desprendibles de pago (2)',null);

-- Caso b3: pago de cartera (dispara paz y salvo + tarea) y libranza visada (dispara desembolso)
insert into public.payments (case_id,amount,payment_date,method,status,responsible_id) values
 ('b3333333-3333-3333-3333-333333333333',12000000,current_date-10,'transferencia','pagado','22222222-2222-2222-2222-222222222222');
insert into public.libranzas (case_id,type,platform,status,sent_date,visacion_date,employer_id) values
 ('b3333333-3333-3333-3333-333333333333','digital','Libranza Popular','visada',current_date-7,current_date-4,'e3333333-3333-3333-3333-333333333333');
update public.disbursements
  set status='realizado', remnant_amount=16500000, disbursement_date=current_date-2, method='transferencia'
  where case_id='b3333333-3333-3333-3333-333333333333';

-- Tareas manuales
insert into public.tasks (title,description,client_id,case_id,assigned_to,priority,status,due_date,created_by) values
 ('Llamar a Martha para confirmar oferta','Confirmar aceptación de la oferta enviada.','a1111111-1111-1111-1111-111111111111','b1111111-1111-1111-1111-111111111111','33333333-3333-3333-3333-333333333333','alta','abierta',current_date+1,'33333333-3333-3333-3333-333333333333'),
 ('Solicitar certificado actualizado Comultrasan','El certificado está vencido; pedir uno nuevo.',null,'b4444444-4444-4444-4444-444444444444','33333333-3333-3333-3333-333333333333','alta','abierta',current_date+2,'22222222-2222-2222-2222-222222222222');

-- Comunicaciones
insert into public.communications (client_id,case_id,type,direction,summary,next_action,next_action_date,responsible_id) values
 ('a1111111-1111-1111-1111-111111111111','b1111111-1111-1111-1111-111111111111','whatsapp','saliente','Se envió la oferta por WhatsApp; cliente la revisará.','Llamar para confirmar',current_date+1,'33333333-3333-3333-3333-333333333333'),
 ('a3333333-3333-3333-3333-333333333333','b3333333-3333-3333-3333-333333333333','llamada','saliente','Se confirmó el desembolso del remanente.',null,null,'22222222-2222-2222-2222-222222222222');
