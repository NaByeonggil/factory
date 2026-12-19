"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { routing } from "@/i18n/routing";
import { text, type ActionState } from "@/lib/validations/admin";

const companySchema = z.object({
  ceo: z.string().trim().min(1, "대표이사를 입력해주세요.").max(50),
  bizNo: z.string().trim().min(1, "사업자등록번호를 입력해주세요.").max(30),
  address: z.string().trim().min(1, "주소를 입력해주세요.").max(200),
  tel: z.string().trim().min(1, "대표전화를 입력해주세요.").max(30),
  fax: z.string().trim().max(30),
});

/** 푸터에 표시되는 법인 정보(SiteSetting "company") 저장 */
export async function saveCompanyInfo(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSession(["ADMIN"]);

  const parsed = companySchema.safeParse({
    ceo: text(formData, "ceo"),
    bizNo: text(formData, "bizNo"),
    address: text(formData, "address"),
    tel: text(formData, "tel"),
    fax: text(formData, "fax"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".");
      fieldErrors[key] ??= issue.message;
    }
    return { error: "입력값을 확인해주세요.", fieldErrors };
  }

  try {
    const existing = await prisma.siteSetting.findUnique({ where: { key: "company" } });
    // name 등 이 폼에서 다루지 않는 기존 값은 보존합니다
    const value = {
      ...((existing?.value as Record<string, unknown> | null) ?? {}),
      ...parsed.data,
    };
    await prisma.siteSetting.upsert({
      where: { key: "company" },
      create: { key: "company", value },
      update: { value },
    });
  } catch (error) {
    console.error("[saveCompanyInfo]", error);
    return { error: "저장 중 오류가 발생했습니다." };
  }

  // 푸터는 로케일 레이아웃에서 렌더링되므로 하위 경로 전체를 비웁니다
  for (const locale of routing.locales) revalidatePath(`/${locale}`, "layout");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}
