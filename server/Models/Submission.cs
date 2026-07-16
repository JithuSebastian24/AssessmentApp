namespace AssessmentApp.Api.Models;

public class Submission
{
    public int Id { get; set; }
    public int AssessmentId { get; set; }
    public Assessment? Assessment { get; set; }

    public string RespondentName { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

    public List<Answer> Answers { get; set; } = new();
}
