import { skills as defaultSkills } from '../data/dummyData'

const Skills = ({ skills: propSkills }) => {
  const skillsToUse = propSkills && propSkills.length > 0 ? propSkills : defaultSkills

  return (
    <section id="skills" className="py-24 px-4 bg-white dark:bg-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 text-sm font-semibold mb-4">
            My Expertise
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Skills & Technologies
          </h2>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Tools and technologies I use to ensure software quality
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 max-w-[900px] mx-auto">
          {skillsToUse.map((skill) => (
            <div
              key={skill.id}
              className="flex flex-col items-center justify-center p-6 w-[130px] bg-white dark:bg-slate-800 rounded-3xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all border border-slate-100 dark:border-slate-700"
            >
              <span className="text-4xl mb-3">{skill.icon}</span>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300 text-center">{skill.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Skills
