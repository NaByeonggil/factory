"use client";

import { useActionState } from "react";
import { saveCompanyInfo } from "@/actions/settings";
import {
  AdminCard,
  FormError,
  SavedNotice,
  SubmitButton,
} from "@/components/admin/form-shell";
import { Field, Input } from "@/components/ui/field";
import type { CompanyInfo } from "@/components/site/footer";
import type { ActionState } from "@/lib/validations/admin";

export function CompanyForm({
  values,
  saved,
}: {
  values: CompanyInfo;
  saved?: boolean;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(
    saveCompanyInfo,
    {},
  );
  const err = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-6">
      <SavedNotice show={Boolean(saved) && !state.error} />
      <FormError state={state} />

      <AdminCard
        title="푸터 회사 정보"
        description="공개 사이트 하단(푸터)에 모든 언어 공통으로 표시됩니다. 팩스번호를 비우면 표시하지 않습니다."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="대표이사" htmlFor="ceo" required error={err.ceo}>
            <Input id="ceo" name="ceo" defaultValue={values.ceo} required />
          </Field>
          <Field label="사업자등록번호" htmlFor="bizNo" required error={err.bizNo}>
            <Input
              id="bizNo"
              name="bizNo"
              defaultValue={values.bizNo}
              placeholder="000-00-00000"
              required
            />
          </Field>
          <Field label="주소" htmlFor="address" required error={err.address} className="sm:col-span-2">
            <Input id="address" name="address" defaultValue={values.address} required />
          </Field>
          <Field label="대표전화" htmlFor="tel" required error={err.tel}>
            <Input id="tel" name="tel" type="tel" defaultValue={values.tel} required />
          </Field>
          <Field label="팩스번호" htmlFor="fax" error={err.fax}>
            <Input id="fax" name="fax" type="tel" defaultValue={values.fax ?? ""} />
          </Field>
        </div>
      </AdminCard>

      <div className="flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}
