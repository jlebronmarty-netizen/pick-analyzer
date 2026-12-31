do $$
begin
 assert not has_table_privilege('ncaab_h1_capability','public.ncaab_daily_predictions_v1','UPDATE');
 assert not has_table_privilege('ncaab_h1_capability','ncaab_private_pilot.slot','INSERT');
 assert not has_table_privilege('ncaab_h1_capability','public.ncaab_daily_outcomes_v1','SELECT');
 assert not has_function_privilege('ncaab_h1_capability','public.ncaab_calibration_pairs_v2(timestamptz,text,integer)','EXECUTE');
 assert not has_function_privilege('anon','ncaab_private_pilot.history_for_slot(text,text,integer)','EXECUTE');
 assert has_function_privilege('ncaab_h1_capability','ncaab_private_pilot.history_for_slot(text,text,integer)','EXECUTE');
end $$;
set role ncaab_h1_capability;
select 'SCOPE_OK' where (public.ncaab_pilot_transport_v1('other','audit')->>'state')='OUTSIDE_SLOT' and not exists(select from ncaab_private_pilot.history_for_slot('other','',1));
reset role;
