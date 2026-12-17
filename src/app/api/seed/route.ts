import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase";
import { EMPLOYEES, getRecentMonths, MANAGER_USER } from "@/lib/team";

function buildSeedRows() {
  // Use the last 3 completed months relative to current date (leaving current month open!)
  const months = getRecentMonths(4); // [current, m-1, m-2, m-3]
  const m1 = months[1];
  const m2 = months[2];
  const m3 = months[3];

  const templates: Array<{
    empIndex: number;
    month: string;
    q: number;
    a: number;
    t: number;
    comment: string;
    ai: boolean;
  }> = [
    {
      empIndex: 0,
      month: m3,
      q: 4,
      a: 4,
      t: 4,
      comment:
        "Maintained strict -18C bay compliance across all shifts. Handover notes to the night crew can be slightly more detailed.",
      ai: false,
    },
    {
      empIndex: 0,
      month: m2,
      q: 4,
      a: 5,
      t: 4,
      comment:
        "Zero missed temperature logs and improved pallet staging turnaround by 12%. Great consistency on early morning dispatches.",
      ai: false,
    },
    {
      empIndex: 0,
      month: m1,
      q: 5,
      a: 5,
      t: 5,
      comment:
        "Led the peak-season audit with zero temperature excursions and coached two new bay associates through SOP certification.",
      ai: true,
    },
    {
      empIndex: 1,
      month: m3,
      q: 5,
      a: 5,
      t: 4,
      comment:
        "Caught two calibration drifts before pharma dispatch. Thorough root-cause documentation.",
      ai: false,
    },
    {
      empIndex: 1,
      month: m2,
      q: 4,
      a: 3,
      t: 4,
      comment:
        "Lab audit reports remain accurate, though three late shift arrivals delayed morning sensor sign-offs.",
      ai: false,
    },
    {
      empIndex: 1,
      month: m1,
      q: 3,
      a: 2,
      t: 3,
      comment:
        "Output quality dipped during the third week alongside four unscheduled absences. Let us review workload and shift timing in our 1:1.",
      ai: true,
    },
    {
      empIndex: 2,
      month: m2,
      q: 4,
      a: 4,
      t: 5,
      comment:
        "Smoothly rerouted three reefer trucks during highway closures without spoiling dairy cargo. Strong coordination with drivers.",
      ai: false,
    },
    {
      empIndex: 2,
      month: m1,
      q: 4,
      a: 5,
      t: 5,
      comment:
        "On-time dispatch rate reached 97%. Proactively covered weekend escalation desk when a teammate was out.",
      ai: false,
    },
    {
      empIndex: 3,
      month: m2,
      q: 5,
      a: 4,
      t: 4,
      comment:
        "Reduced compressor downtime by completing preventive checks ahead of schedule.",
      ai: false,
    },
    {
      empIndex: 3,
      month: m1,
      q: 5,
      a: 5,
      t: 4,
      comment:
        "Resolved the Zone-B condenser fault in under two hours. Pairing with junior techs on diagnostics next month will amplify team resilience.",
      ai: true,
    },
    {
      empIndex: 4,
      month: m2,
      q: 3,
      a: 4,
      t: 4,
      comment:
        "Cycle counts are generally accurate, but two SKU mismatches in Bay 4 needed manual recounting.",
      ai: false,
    },
    {
      empIndex: 4,
      month: m1,
      q: 4,
      a: 4,
      t: 4,
      comment:
        "Improved barcode scan verification discipline—zero discrepancies in last month's audit.",
      ai: false,
    },
    {
      empIndex: 5,
      month: m2,
      q: 5,
      a: 5,
      t: 5,
      comment:
        "Handled three urgent pharma cold-chain escalations calmly and kept client SLA at 100%.",
      ai: false,
    },
    {
      empIndex: 5,
      month: m1,
      q: 5,
      a: 4,
      t: 5,
      comment:
        "Maintained top SLA scores and mentored new account coordinators on exception playbooks.",
      ai: false,
    },
    {
      empIndex: 6,
      month: m2,
      q: 4,
      a: 4,
      t: 3,
      comment:
        "Fast loading speeds on Bay 1, though handoff friction with QA caused minor holdbacks.",
      ai: false,
    },
    {
      empIndex: 6,
      month: m1,
      q: 4,
      a: 4,
      t: 2,
      comment:
        "Strong individual throughput, but skipped two daily standups and pushed unverified manifests without QA sign-off. Needs tighter cross-team alignment.",
      ai: true,
    },
    {
      empIndex: 7,
      month: m2,
      q: 4,
      a: 5,
      t: 4,
      comment:
        "Automated daily logger battery health alerts across 40 reefer units.",
      ai: false,
    },
    {
      empIndex: 7,
      month: m1,
      q: 5,
      a: 5,
      t: 5,
      comment:
        "Zero sensor blind spots during peak load; documented troubleshooting guide adopted by all shifts.",
      ai: false,
    },
    {
      empIndex: 8,
      month: m1,
      q: 4,
      a: 4,
      t: 4,
      comment: "Cut empty return mileage by 8% across Pune-Mumbai corridor routes.",
      ai: false,
    },
    {
      empIndex: 9,
      month: m1,
      q: 4,
      a: 5,
      t: 5,
      comment:
        "Completed thermal liner validation tests on schedule and collaborated well with procurement.",
      ai: false,
    },
    {
      empIndex: 10,
      month: m1,
      q: 4,
      a: 3,
      t: 4,
      comment:
        "Night shift throughput is solid, though two late shift handovers impacted morning dock readiness.",
      ai: false,
    },
    {
      empIndex: 11,
      month: m1,
      q: 5,
      a: 5,
      t: 4,
      comment:
        "Client renewal feedback praised Tanya for transparent real-time delay updates.",
      ai: false,
    },
  ];

  return templates.map((item) => {
    const emp = EMPLOYEES[item.empIndex];
    return {
      employee_id: emp.id,
      employee_name: emp.name,
      employee_role: emp.title,
      department: emp.department,
      manager_name: MANAGER_USER.name,
      review_month: item.month,
      output_quality: item.q,
      attendance: item.a,
      teamwork: item.t,
      comment: item.comment,
      ai_enhanced: item.ai,
    };
  });
}

export async function POST() {
  const supabase = createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const rows = buildSeedRows();
  const { data, error } = await supabase
    .from("performance_reviews")
    .upsert(rows, { onConflict: "employee_id,review_month" })
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    inserted: data?.length ?? rows.length,
  });
}
