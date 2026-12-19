import { CompanyForm } from "@/components/admin/company-form";
import { requireSession } from "@/lib/auth";
import { getCompanyInfo } from "@/lib/settings";

export const dynamic = "force-dynamic";

/** 푸터에 노출되는 법인 정보(대표이사·사업자등록번호·주소·전화·팩스) 관리. 관리자 전용 */
export default async function AdminSettingsPage(props: PageProps<"/admin/settings">) {
  await requireSession(["ADMIN"]);
  const search = await props.searchParams;
  const company = await getCompanyInfo();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">회사 정보</h1>
        <p className="mt-1 text-sm text-ink-500">
          저장하면 공개 사이트 푸터에 바로 반영됩니다
        </p>
      </div>
      <CompanyForm values={company} saved={search.saved === "1"} />
    </div>
  );
}
