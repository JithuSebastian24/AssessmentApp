using System.ComponentModel.DataAnnotations;
using AssessmentApp.Api.Models;

namespace AssessmentApp.Api.Dtos;

// ---- Create ----

public class CreateQuestionDto
{
    [Required]
    public string Text { get; set; } = string.Empty;
    public QuestionType Type { get; set; } = QuestionType.Text;
    public List<string> Options { get; set; } = new();
}

public class CreateAssessmentDto
{
    [Required]
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    [MinLength(1, ErrorMessage = "An assessment must have at least one question.")]
    public List<CreateQuestionDto> Questions { get; set; } = new();
}

// ---- Read ----

public class QuestionDto
{
    public int Id { get; set; }
    public string Text { get; set; } = string.Empty;
    public QuestionType Type { get; set; }
    public List<string> Options { get; set; } = new();
    public int Order { get; set; }

    public static QuestionDto FromModel(Question q) => new()
    {
        Id = q.Id,
        Text = q.Text,
        Type = q.Type,
        Options = q.Options,
        Order = q.Order
    };
}

public class AssessmentSummaryDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public int QuestionCount { get; set; }
    public int SubmissionCount { get; set; }
}

public class AssessmentDetailDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public List<QuestionDto> Questions { get; set; } = new();
}

// ---- Submit ----

public class SubmitAnswerDto
{
    public int QuestionId { get; set; }
    public List<string> Values { get; set; } = new();
}

public class SubmitAssessmentDto
{
    [Required]
    public string RespondentName { get; set; } = string.Empty;
    public List<SubmitAnswerDto> Answers { get; set; } = new();
}

public class AnswerDto
{
    public int QuestionId { get; set; }
    public string QuestionText { get; set; } = string.Empty;
    public List<string> Values { get; set; } = new();
}

public class SubmissionDto
{
    public int Id { get; set; }
    public int AssessmentId { get; set; }
    public string RespondentName { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
    public List<AnswerDto> Answers { get; set; } = new();
}
