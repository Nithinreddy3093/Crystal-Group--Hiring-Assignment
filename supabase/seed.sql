-- Crystal People (Lite) — Sample Monthly Check-in Seed Data
-- Covers historical months (2026-09, 2026-10, 2026-11) for Crystal Group's 20-person team,
-- leaving 2026-12 open for live Manager check-ins.

insert into public.performance_reviews (
  employee_id, employee_name, employee_role, department, manager_name,
  review_month, output_quality, attendance, teamwork, comment, ai_enhanced, created_at
) values
  -- Aarav Mehta (emp-01) — steady improvement
  ('emp-01', 'Aarav Mehta', 'Cold Storage Supervisor', 'Cold Storage Ops', 'Ananya Rao', '2026-09', 4, 4, 4, 'Maintained strict -18C bay compliance across all shifts. Handover notes to the night crew can be slightly more detailed.', false, '2026-09-29T11:30:00Z'),
  ('emp-01', 'Aarav Mehta', 'Cold Storage Supervisor', 'Cold Storage Ops', 'Ananya Rao', '2026-10', 4, 5, 4, 'Zero missed logs in October and improved pallet staging turnaround by 12%. Great consistency on early morning dispatches.', false, '2026-10-30T10:15:00Z'),
  ('emp-01', 'Aarav Mehta', 'Cold Storage Supervisor', 'Cold Storage Ops', 'Ananya Rao', '2026-11', 5, 5, 5, 'Led the peak-season audit with zero temperature excursions and coached two new bay associates through SOP certification.', true, '2026-11-28T16:40:00Z'),

  -- Priya Nair (emp-02) — attendance dip to catch via AI Team Pulse
  ('emp-02', 'Priya Nair', 'Temperature QA Analyst', 'Quality & Compliance', 'Ananya Rao', '2026-09', 5, 5, 4, 'Caught two calibration drifts before pharma dispatch. Thorough root-cause documentation.', false, '2026-09-29T12:00:00Z'),
  ('emp-02', 'Priya Nair', 'Temperature QA Analyst', 'Quality & Compliance', 'Ananya Rao', '2026-10', 4, 3, 4, 'Lab audit reports remain accurate, though three late shift arrivals delayed morning sensor sign-offs.', false, '2026-10-30T14:20:00Z'),
  ('emp-02', 'Priya Nair', 'Temperature QA Analyst', 'Quality & Compliance', 'Ananya Rao', '2026-11', 3, 2, 3, 'Output quality dipped slightly during the third week alongside four unscheduled absences. Let us check workload and shift timing in our 1:1.', true, '2026-11-29T09:50:00Z'),

  -- Rohan Verma (emp-03)
  ('emp-03', 'Rohan Verma', 'Fleet Dispatch Coordinator', 'Fleet & Dispatch', 'Ananya Rao', '2026-10', 4, 4, 5, 'Smoothly rerouted three reefer trucks during highway closures without spoiling dairy cargo. Strong coordination with drivers.', false, '2026-10-30T15:00:00Z'),
  ('emp-03', 'Rohan Verma', 'Fleet Dispatch Coordinator', 'Fleet & Dispatch', 'Ananya Rao', '2026-11', 4, 5, 5, 'On-time dispatch rate reached 97%. Proactively covered weekend escalation desk when a teammate was out.', false, '2026-11-28T17:10:00Z'),

  -- Sneha Iyer (emp-04)
  ('emp-04', 'Sneha Iyer', 'Reefer Maintenance Tech', 'Fleet & Dispatch', 'Ananya Rao', '2026-10', 5, 4, 4, 'Reduced compressor downtime by completing preventive checks ahead of schedule.', false, '2026-10-29T13:10:00Z'),
  ('emp-04', 'Sneha Iyer', 'Reefer Maintenance Tech', 'Fleet & Dispatch', 'Ananya Rao', '2026-11', 5, 5, 4, 'Resolved the Zone-B condenser fault in under two hours. Pairing with junior techs on diagnostics next month will amplify team resilience.', true, '2026-11-28T15:05:00Z'),

  -- Kabir Sharma (emp-05)
  ('emp-05', 'Kabir Sharma', 'Inventory Control Associate', 'Cold Storage Ops', 'Ananya Rao', '2026-10', 3, 4, 4, 'Cycle counts are generally accurate, but two SKU mismatches in Bay 4 needed manual recounting.', false, '2026-10-30T11:45:00Z'),
  ('emp-05', 'Kabir Sharma', 'Inventory Control Associate', 'Cold Storage Ops', 'Ananya Rao', '2026-11', 4, 4, 4, 'Improved barcode scan verification discipline—zero discrepancies in November audit.', false, '2026-11-29T11:20:00Z'),

  -- Meera Krishnan (emp-06)
  ('emp-06', 'Meera Krishnan', 'Client Fulfillment Lead', 'Client Fulfillment', 'Ananya Rao', '2026-10', 5, 5, 5, 'Handled three urgent pharma cold-chain escalations calmly and kept client SLA at 100%.', false, '2026-10-30T16:30:00Z'),
  ('emp-06', 'Meera Krishnan', 'Client Fulfillment Lead', 'Client Fulfillment', 'Ananya Rao', '2026-11', 5, 4, 5, 'Maintained top SLA scores and mentored new account coordinators on exception playbooks.', false, '2026-11-29T12:15:00Z'),

  -- Vikram Joshi (emp-07) — teamwork dip
  ('emp-07', 'Vikram Joshi', 'Dock Operations Associate', 'Cold Storage Ops', 'Ananya Rao', '2026-10', 4, 4, 3, 'Fast loading speeds on Bay 1, though handoff friction with QA caused minor holdbacks.', false, '2026-10-30T17:00:00Z'),
  ('emp-07', 'Vikram Joshi', 'Dock Operations Associate', 'Cold Storage Ops', 'Ananya Rao', '2026-11', 4, 4, 2, 'Strong individual throughput, but skipped two daily standups and pushed unverified manifests without QA sign-off. Needs tighter cross-team alignment.', true, '2026-11-29T13:30:00Z'),

  -- Divya Kulkarni (emp-08)
  ('emp-08', 'Divya Kulkarni', 'IoT Sensor Specialist', 'Quality & Compliance', 'Ananya Rao', '2026-10', 4, 5, 4, 'Automated daily logger battery health alerts across 40 reefer units.', false, '2026-10-31T09:15:00Z'),
  ('emp-08', 'Divya Kulkarni', 'IoT Sensor Specialist', 'Quality & Compliance', 'Ananya Rao', '2026-11', 5, 5, 5, 'Zero sensor blind spots during November peak load; documented troubleshooting guide adopted by all shifts.', false, '2026-11-29T14:10:00Z'),

  -- Arjun Deshmukh (emp-09)
  ('emp-09', 'Arjun Deshmukh', 'Route Optimization Analyst', 'Fleet & Dispatch', 'Ananya Rao', '2026-11', 4, 4, 4, 'Cut empty return mileage by 8% across Pune-Mumbai corridor routes.', false, '2026-11-29T15:00:00Z'),

  -- Nisha Patel (emp-10)
  ('emp-10', 'Nisha Patel', 'Packaging Compliance Officer', 'Quality & Compliance', 'Ananya Rao', '2026-11', 4, 5, 5, 'Completed thermal liner validation tests on schedule and collaborated well with procurement.', false, '2026-11-29T15:40:00Z'),

  -- Siddharth Rao (emp-11)
  ('emp-11', 'Siddharth Rao', 'Night Shift Lead', 'Cold Storage Ops', 'Ananya Rao', '2026-11', 4, 3, 4, 'Night shift throughput is solid, though two late shift handovers impacted morning dock readiness.', false, '2026-11-29T16:05:00Z'),

  -- Tanya Bose (emp-12)
  ('emp-12', 'Tanya Bose', 'Key Account Coordinator', 'Client Fulfillment', 'Ananya Rao', '2026-11', 5, 5, 4, 'Client renewal feedback praised Tanya for transparent real-time delay updates.', false, '2026-11-29T16:25:00Z')
on conflict (employee_id, review_month) do nothing;
