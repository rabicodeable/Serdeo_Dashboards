import { markets, setupForms, setupSteps } from "@serdeo/contracts/setup"
import { Hono, type Context } from "hono"

import { serviceTemplates, skillOf } from "../data/setup"
import { allow, body, Problem, type Env } from "../http"

const show = (c: Context<Env>) => {
  const { saved: _, ...setup } = c.get("session").workspace.setup
  return c.json({
    ...setup,
    currency: markets[setup.business.country],
    templates: serviceTemplates,
  })
}

const isStep = (step: string): step is keyof typeof setupForms =>
  Object.hasOwn(setupForms, step)

export const setupRoutes = new Hono<Env>()
  .get("/setup", allow("settings.view"), show)
  .patch("/setup/:step", allow("settings.manage"), async (c) => {
    const step = c.req.param("step")
    if (!isStep(step)) throw new Problem("not-found")
    const { workspace } = c.get("session")
    const { setup, settings } = workspace

    if (step === "business") {
      const input = await body(c, setupForms.business)
      setup.business = input
      settings.profile.name = input.name
    }
    if (step === "services") {
      const { services } = await body(c, setupForms.services)
      setup.services = services
      const skill = skillOf(setup.business.trades[0])
      workspace.services = [
        ...workspace.services.filter(({ id }) => !id.startsWith("setup-")),
        ...services.map((draft, index) => {
          const template = serviceTemplates.find(
            ({ id, name }) =>
              id === draft.template && Object.values(name).includes(draft.name),
          )
          return {
            id: `setup-${index + 1}`,
            name: template?.name ?? { en: draft.name, ar: draft.name },
            skill,
            priceType: draft.priceType,
            price: draft.priceType === "quote" ? 0 : draft.price,
            duration: draft.duration,
            buffer: 15,
            online: draft.priceType !== "quote",
            active: true,
          }
        }),
      ]
    }
    if (step === "hours") {
      const { hours } = await body(c, setupForms.hours)
      setup.hours = hours
      settings.hours.hours = hours
    }
    if (step === "areas") {
      setup.areas = (await body(c, setupForms.areas)).areas
    }

    setup.saved.add(step)
    setup.next = setupSteps.find((name) => !setup.saved.has(name)) ?? "done"
    return show(c)
  })
