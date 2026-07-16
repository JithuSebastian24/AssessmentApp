namespace AssessmentApp.Api.Models;

public class Answer
{
    public int Id { get; set; }

    public int SubmissionId { get; set; }
    public Submission? Submission { get; set; }

    public int QuestionId { get; set; }
    public Question? Question { get; set; }

    /// <summary>
    /// The answer value. For text questions this is free text; for choice
    /// questions this holds the selected option(s), stored as JSON.
    /// </summary>
    public List<string> Values { get; set; } = new();
}
