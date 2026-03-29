const fs = require('fs');
const f = 'StudentDashboard.jsx';
let t = fs.readFileSync(f, 'utf8');

t = t.replace("const [answer, setAnswer] = useState('');", "const [answers, setAnswers] = useState({});");
t = t.replace("setAnswer('');", "setAnswers({});");
t = t.replace("body: JSON.stringify({ answer }),", "body: JSON.stringify({ answers }),");

const regex = /<div className="quiz-box">[\s\S]*?<\/div>\s*<\/>/;
const repl = `<div className="quiz-box">
                  <h3>The Challenge</h3>
                  <form onSubmit={handleSubmitAnswer} className="answer-form">
                    {stageData.questions && stageData.questions.map((q, i) => (
                      <div key={q.id} className="question-block" style={{marginBottom: '20px', textAlign: 'left'}}>
                        <p className="question-text"><strong>Q{i+1}:</strong> {q.text}</p>
                        <div className="options-list" style={{display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px'}}>
                          {q.options.map(opt => (
                            <label key={opt.key} style={{cursor: 'pointer', padding: '8px', backgroundColor: 'var(--bg-card)', borderRadius: '5px', border: '1px solid var(--border-color)'}}>
                              <input
                                type="radio"
                                name={\`q_\${q.id}\`}
                                value={opt.key}
                                checked={answers[q.id] === opt.key}
                                onChange={(e) => setAnswers({...answers, [q.id]: e.target.value})}
                                required
                                style={{marginRight: '10px'}}
                              />
                              <strong>{opt.key}:</strong> {opt.val}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button type="submit" className="submit-answer-btn">Unlock Clue</button>
                  </form>
                  {message && <div className="error-message">{message}</div>}
                </div>
              </>`;

t = t.replace(regex, repl);
fs.writeFileSync(f, t);
console.log('Updated StudentDashboard');
