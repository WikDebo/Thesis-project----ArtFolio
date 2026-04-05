const db = require("../models");
const Skills = db.skills;
const User = db.users;

exports.getMySkills = async (req, res) => {
  try {
    const skills = await Skills.findAll({ where: { userId: req.userId } });
    res.send(skills);
  } catch (err) {
    res.status(500).send({ message: "Error fetching skills: " + err.message });
  }
};
exports.getUserSkills = async (req, res) => {
  const username = req.params.username;

  try {
    const user = await User.findOne({
      where: { username },
      attributes: ["id"],
    });

    if (!user) {
      return res.status(404).send({ message: "User not found." });
    }

    const skills = await Skills.findAll({
      where: { userId: user.id },
      attributes: ["id", "skill"],
    });

    res.send(skills);
  } catch (err) {
    res.status(500).send({ message: "Error retrieving user skills: " + err.message });
  }
};

exports.addSkill = async (req, res) => {
  try {
    const { skill } = req.body;
    if (!skill) return res.status(400).send({ message: "Skill is required" });

    const newSkill = await Skills.create({ skill, userId: req.userId });
    res.send(newSkill);
  } catch (err) {
    res.status(500).send({ message: "Error adding skill: " + err.message });
  }
};

exports.updateSkill = async (req, res) => {
  try {
    const { skill } = req.body;
    const { id } = req.params;

    const [updated] = await Skills.update(
      { skill },
      { where: { id, userId: req.userId } }
    );

    if (!updated) return res.status(404).send({ message: "Skill not found" });
    res.send({ message: "Skill updated successfully" });
  } catch (err) {
    res.status(500).send({ message: "Error updating skill: " + err.message });
  }
};

exports.deleteSkill = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Skills.destroy({ where: { id, userId: req.userId } });

    if (!deleted) return res.status(404).send({ message: "Skill not found" });
    res.send({ message: "Skill deleted successfully" });
  } catch (err) {
    res.status(500).send({ message: "Error deleting skill: " + err.message });
  }
};
