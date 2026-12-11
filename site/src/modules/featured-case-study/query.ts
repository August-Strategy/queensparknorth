import {caseStudyCard, media} from '../../lib/sanity/fragments'
export const query = /* groq */ `label, imageSide, caseStudy->{${caseStudyCard}, hero{${media}}}`
