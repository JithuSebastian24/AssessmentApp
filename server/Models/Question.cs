namespace AssessmentApp.Api.Models;

public enum QuestionType
{
    Text,
    SingleChoice,
    MultipleChoice
}

public class Question
{
    public int Id { get; set; }
    public int AssessmentId { get; set; }
    public Assessment? Assessment { get; set; }

    public string Text { get; set; } = string.Empty;
    public QuestionType Type { get; set; } = QuestionType.Text;

    /// <summary>Available options for choice questions, stored as JSON.</summary>
    public List<string> Options { get; set; } = new();

    public int Order { get; set; }

    public List<Answer> Answers { get; set; } = new();
}
