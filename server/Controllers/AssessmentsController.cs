using AssessmentApp.Api.Data;
using AssessmentApp.Api.Dtos;
using AssessmentApp.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AssessmentApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AssessmentsController : ControllerBase
{
    private readonly AppDbContext _db;

    public AssessmentsController(AppDbContext db)
    {
        _db = db;
    }

    // GET /api/assessments
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AssessmentSummaryDto>>> GetAll()
    {
        var items = await _db.Assessments
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new AssessmentSummaryDto
            {
                Id = a.Id,
                Title = a.Title,
                Description = a.Description,
                CreatedAt = a.CreatedAt,
                QuestionCount = a.Questions.Count,
                SubmissionCount = a.Submissions.Count
            })
            .ToListAsync();

        return Ok(items);
    }

    // GET /api/assessments/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<AssessmentDetailDto>> GetById(int id)
    {
        var assessment = await _db.Assessments
            .Include(a => a.Questions.OrderBy(q => q.Order))
            .FirstOrDefaultAsync(a => a.Id == id);

        if (assessment is null)
            return NotFound();

        return Ok(new AssessmentDetailDto
        {
            Id = assessment.Id,
            Title = assessment.Title,
            Description = assessment.Description,
            CreatedAt = assessment.CreatedAt,
            Questions = assessment.Questions.Select(QuestionDto.FromModel).ToList()
        });
    }

    // POST /api/assessments
    [HttpPost]
    public async Task<ActionResult<AssessmentDetailDto>> Create(CreateAssessmentDto dto)
    {
        if (dto.Questions.Count == 0)
            ModelState.AddModelError(nameof(dto.Questions), "An assessment must have at least one question.");

        for (var i = 0; i < dto.Questions.Count; i++)
        {
            var q = dto.Questions[i];
            var isChoice = q.Type is QuestionType.SingleChoice or QuestionType.MultipleChoice;
            if (isChoice && q.Options.Count(o => !string.IsNullOrWhiteSpace(o)) < 2)
                ModelState.AddModelError($"Questions[{i}].Options", "Choice questions need at least two options.");
        }

        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        var assessment = new Assessment
        {
            Title = dto.Title.Trim(),
            Description = dto.Description.Trim(),
            Questions = dto.Questions.Select((q, index) => new Question
            {
                Text = q.Text.Trim(),
                Type = q.Type,
                Options = q.Type is QuestionType.Text
                    ? new List<string>()
                    : q.Options.Where(o => !string.IsNullOrWhiteSpace(o)).Select(o => o.Trim()).ToList(),
                Order = index
            }).ToList()
        };

        _db.Assessments.Add(assessment);
        await _db.SaveChangesAsync();

        var result = new AssessmentDetailDto
        {
            Id = assessment.Id,
            Title = assessment.Title,
            Description = assessment.Description,
            CreatedAt = assessment.CreatedAt,
            Questions = assessment.Questions.OrderBy(q => q.Order).Select(QuestionDto.FromModel).ToList()
        };

        return CreatedAtAction(nameof(GetById), new { id = assessment.Id }, result);
    }

    // DELETE /api/assessments/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var assessment = await _db.Assessments.FindAsync(id);
        if (assessment is null)
            return NotFound();

        _db.Assessments.Remove(assessment);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // POST /api/assessments/5/submissions
    [HttpPost("{id:int}/submissions")]
    public async Task<ActionResult<SubmissionDto>> Submit(int id, SubmitAssessmentDto dto)
    {
        var assessment = await _db.Assessments
            .Include(a => a.Questions)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (assessment is null)
            return NotFound();

        if (string.IsNullOrWhiteSpace(dto.RespondentName))
            ModelState.AddModelError(nameof(dto.RespondentName), "Respondent name is required.");

        var questionsById = assessment.Questions.ToDictionary(q => q.Id);
        var providedIds = dto.Answers.Select(a => a.QuestionId).ToHashSet();

        foreach (var answer in dto.Answers)
        {
            if (!questionsById.ContainsKey(answer.QuestionId))
                ModelState.AddModelError(nameof(dto.Answers),
                    $"Question {answer.QuestionId} does not belong to this assessment.");
        }

        foreach (var question in assessment.Questions)
        {
            var answer = dto.Answers.FirstOrDefault(a => a.QuestionId == question.Id);
            var values = answer?.Values.Where(v => !string.IsNullOrWhiteSpace(v)).ToList() ?? new List<string>();
            if (values.Count == 0)
                ModelState.AddModelError(nameof(dto.Answers), $"Question \"{question.Text}\" must be answered.");
            if (question.Type == QuestionType.SingleChoice && values.Count > 1)
                ModelState.AddModelError(nameof(dto.Answers),
                    $"Question \"{question.Text}\" allows only one selection.");
        }

        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        var submission = new Submission
        {
            AssessmentId = id,
            RespondentName = dto.RespondentName.Trim(),
            Answers = assessment.Questions.Select(question =>
            {
                var answer = dto.Answers.First(a => a.QuestionId == question.Id);
                return new Answer
                {
                    QuestionId = question.Id,
                    Values = answer.Values.Where(v => !string.IsNullOrWhiteSpace(v)).Select(v => v.Trim()).ToList()
                };
            }).ToList()
        };

        _db.Submissions.Add(submission);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetSubmissions), new { id }, ToDto(submission, questionsById));
    }

    // GET /api/assessments/5/submissions
    [HttpGet("{id:int}/submissions")]
    public async Task<ActionResult<IEnumerable<SubmissionDto>>> GetSubmissions(int id)
    {
        var assessment = await _db.Assessments
            .Include(a => a.Questions)
            .Include(a => a.Submissions)
                .ThenInclude(s => s.Answers)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (assessment is null)
            return NotFound();

        var questionsById = assessment.Questions.ToDictionary(q => q.Id);
        var submissions = assessment.Submissions
            .OrderByDescending(s => s.SubmittedAt)
            .Select(s => ToDto(s, questionsById))
            .ToList();

        return Ok(submissions);
    }

    private static SubmissionDto ToDto(Submission s, IReadOnlyDictionary<int, Question> questionsById) => new()
    {
        Id = s.Id,
        AssessmentId = s.AssessmentId,
        RespondentName = s.RespondentName,
        SubmittedAt = s.SubmittedAt,
        Answers = s.Answers.Select(a => new AnswerDto
        {
            QuestionId = a.QuestionId,
            QuestionText = questionsById.TryGetValue(a.QuestionId, out var q) ? q.Text : string.Empty,
            Values = a.Values
        }).ToList()
    };
}
