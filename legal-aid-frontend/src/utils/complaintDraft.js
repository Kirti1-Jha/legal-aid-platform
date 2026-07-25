/**
 * Builds a formal complaint draft from whatever case details are available.
 * Shared by ResultPage (document-upload flow) and AssistantPage (chat flow)
 * so both entry points produce the same draft format.
 */
export function buildComplaintDraft({ category, description, entities, email }) {
  const date  = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
  const names = entities?.filter(e => e.label === "PERSON").map(e => e.text).join(", ") || ""
  const locs  = entities?.filter(e => e.label === "GPE" || e.label === "LOC").map(e => e.text).join(", ") || ""
  const dates = entities?.filter(e => e.label === "DATE").map(e => e.text).join(", ") || ""

  return `To,
The Concerned Authority
[Office Name / Thana / Court / District Office]
[Address]

Date: ${date}

Subject: Complaint regarding ${category || "Legal Matter"}

Respected Sir/Madam,

I, ${email || "[Your Full Name]"}, a resident of ${locs || "[Your Address]"}, wish to bring the following matter to your kind attention.

${description ? description : "[Describe your problem in detail here]"}

${names ? `Persons involved: ${names}` : ""}
${dates ? `Relevant date(s): ${dates}` : ""}

I request you to take appropriate action in this matter at the earliest.

I am enclosing all relevant documents as proof.

Thanking you,

Yours faithfully,
${email || "[Your Name]"}
Date: ${date}

---
[Signature]
[Contact Number]
[Address]`
}
