-- Active Marketing Editors can read and edit existing CRM records only.
-- Owner INSERT policies and all grants stay as they are.
create policy "Marketing reads customer CRM" on public.wons_crm_customers
  for select to authenticated using ((select private.staff_role()) = 'marketing_editor');
create policy "Marketing edits customer CRM" on public.wons_crm_customers
  for update to authenticated using ((select private.staff_role()) = 'marketing_editor')
  with check ((select private.staff_role()) = 'marketing_editor');
create policy "Marketing reads CRM birthdays" on public.wons_crm_birthdays
  for select to authenticated using ((select private.staff_role()) = 'marketing_editor');
create policy "Marketing edits CRM birthdays" on public.wons_crm_birthdays
  for update to authenticated using ((select private.staff_role()) = 'marketing_editor')
  with check ((select private.staff_role()) = 'marketing_editor');
